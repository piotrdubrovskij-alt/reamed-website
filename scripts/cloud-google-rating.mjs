// Connects reamed.lt to the clinic's own Google Business Profile, so that the rating and the number of reviews update by
// themselves once a day (src/lib/google-rating.ts). Run in Cloud Shell as info@reamed.lt, which manages the profile:
//   node scripts/cloud-google-rating.mjs           connect; a person presses "Allow" in Google's own window
//   node scripts/cloud-google-rating.mjs status    has Google approved the access, what the site shows now
//   node scripts/cloud-google-rating.mjs off       disconnect; the site keeps the numbers checked by hand
//
// Google has to approve the project for the Business Profile API first: https://support.google.com/business/contact/api_default,
// «Application for Basic API Access», sent from info@reamed.lt with the project number this script prints (CLAUDE.md, «Отзывы»).
// Uses the project's existing OAuth client (secret klinika-private). Google has no read-only right for a profile: the
// site's code only reads two numbers, and the key stays in Secret Manager. Nothing secret is printed.
import { execFileSync } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import { createInterface } from "node:readline/promises";

const PROJECT = process.env.PROJECT || "reamed-site";
const REGION = process.env.REGION || "europe-west1";
const SERVICE = process.env.SERVICE || "reamed-site";
const SECRET = process.env.SECRET || "reamed-google-rating";
const CLIENT_SECRET = "klinika-private";
const ACCOUNT = "info@reamed.lt";
/** ReaMed on Google Maps, the same number as in src/data/google-reviews.ts. */
const CID = "5379242466351535503";
const REDIRECT = "http://127.0.0.1:5175/oauth/google/callback";
const SCOPE = "https://www.googleapis.com/auth/business.manage";
const TERMS = "https://developers.google.com/my-business/content/policies";
// A stand-in for Google and gcloud on this machine, for checks only.
const TEST = /^http:\/\/127\.0\.0\.1:\d+$/.test(process.env.GOOGLE_RATING_TEST_ORIGIN ?? "") ? process.env.GOOGLE_RATING_TEST_ORIGIN : "";

const stop = (message) => {
  console.error(`\n${message}`);
  process.exit(1);
};
const gcloud = (args, input) =>
  execFileSync("gcloud", [`--project=${PROJECT}`, "--quiet", ...args], {
    encoding: "utf8",
    maxBuffer: 16 * 1024 * 1024,
    stdio: ["pipe", "pipe", "pipe"],
    ...(input !== undefined && { input }),
  }).trim();
const tried = (args) => {
  try {
    return gcloud(args) || true;
  } catch {
    return false;
  }
};
async function get(url, token, headers = {}) {
  const { pathname, search } = new URL(url);
  const res = await fetch(TEST ? TEST + pathname + search : url, {
    headers: { ...(token && { Authorization: `Bearer ${token}` }), ...headers },
    signal: AbortSignal.timeout(20000),
  }).catch(() => null);
  return { status: res?.status ?? 0, body: (await res?.json().catch(() => null)) ?? {} };
}

/** Requests a minute Google allows this project: 0 until the application is approved, null when it cannot be read. */
async function quota() {
  const service = "mybusinessaccountmanagement.googleapis.com";
  const { body } = await get(
    `https://serviceusage.googleapis.com/v1beta1/projects/${PROJECT}/services/${service}/consumerQuotaMetrics`,
    gcloud(["auth", "print-access-token"]),
    { "x-goog-user-project": PROJECT },
  );
  const limits = (body.metrics ?? [])
    .flatMap((m) => m.consumerQuotaLimits ?? [])
    .filter((l) => l.unit?.includes("/min/"))
    .flatMap((l) => l.quotaBuckets ?? [])
    .map((b) => Number(b.effectiveLimit))
    .filter(Number.isFinite);
  return limits.length ? Math.max(...limits) : null;
}

const notApproved = () =>
  `Google has not approved this project for the Business Profile API yet (allowed requests: 0). Apply once, from ${ACCOUNT}:
  https://support.google.com/business/contact/api_default
  «Application for Basic API Access», project number ${gcloud(["projects", "describe", PROJECT, "--format=value(projectNumber)"])}, website https://reamed.lt.
Google answers by e-mail, its own estimate is up to 14 days. Then run this again. The site is as it was.`;

async function shown() {
  const { status, body } = await get("https://reamed.lt/api/google-rating");
  return status === 200 ? body : null;
}

async function status() {
  const allowed = await quota();
  console.log(`Business Profile API: ${allowed === null ? "the quota could not be read" : allowed > 0 ? `approved, ${allowed} requests a minute` : "not approved yet"}`);
  const env = gcloud(["run", "services", "describe", SERVICE, `--region=${REGION}`, "--format=yaml(spec.template.spec.containers[0].env)"]);
  console.log(`Key on the site's server: ${env.includes("GOOGLE_RATING_ACCESS") ? "connected" : "not connected"}`);
  const site = await shown();
  console.log(site ? `reamed.lt shows ${site.rating}, ${site.count} reviews, as of ${site.updated}` : "reamed.lt/api/google-rating did not answer");
}

function off() {
  gcloud(["run", "services", "update", SERVICE, `--region=${REGION}`, "--remove-secrets=GOOGLE_RATING_ACCESS"]);
  if (tried(["secrets", "describe", SECRET])) gcloud(["secrets", "delete", SECRET]);
  // Not revoked at Google: that would cut off every key of this OAuth client, the clinic system's calendar included.
  console.log("Disconnected, the key is deleted. The site shows the numbers from src/data/google-reviews.ts.");
}

async function connect() {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const ask = async (question) => (await rl.question(question)).trim();
  const yes = async (question) => /^y(es)?$/i.test(await ask(`${question} (y/n) `));

  if (!(await yes(`\nThis turns on Google's Business Profile APIs for ${PROJECT}, which accepts their terms:\n  ${TERMS}\nGo on?`))) stop("Nothing changed.");
  gcloud(["services", "enable", "mybusinessaccountmanagement.googleapis.com", "mybusinessbusinessinformation.googleapis.com"]);
  if ((await quota()) === 0) stop(notApproved());
  // The stable reviews method lives in an API that Google opens only to approved projects.
  tried(["services", "enable", "mybusiness.googleapis.com"]);

  const bundle = JSON.parse(gcloud(["secrets", "versions", "access", "latest", `--secret=${CLIENT_SECRET}`]));
  const client = JSON.parse(Buffer.from(bundle["google-oauth-client.json"] ?? "", "base64").toString("utf8") || "{}").web;
  if (!client?.client_id || !client.client_secret || !client.redirect_uris?.includes(REDIRECT)) stop(`No usable OAuth client in ${CLIENT_SECRET}. The site is as it was.`);

  const verifier = randomBytes(48).toString("base64url");
  const state = randomBytes(24).toString("base64url");
  const auth = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  auth.search = new URLSearchParams({
    client_id: client.client_id,
    redirect_uri: REDIRECT,
    response_type: "code",
    scope: SCOPE,
    access_type: "offline",
    prompt: "consent",
    login_hint: ACCOUNT,
    include_granted_scopes: "false",
    state,
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    code_challenge_method: "S256",
  }).toString();
  console.log(`\n1. Open this address in the browser where ${ACCOUNT} is signed in, and press Allow:\n\n${auth}`);
  console.log('\n2. The browser then shows "127.0.0.1 refused to connect". Copy the whole address of that page.');
  const pasted = await ask("\nPaste the address here: ");
  const back = URL.canParse(pasted) ? new URL(pasted).searchParams : new URLSearchParams();
  if (back.get("state") !== state || back.get("error") || !back.get("code")) stop("Access was not granted, or the address is from another attempt. The site is as it was.");

  const res = await fetch(`${TEST || "https://oauth2.googleapis.com"}/token`, {
    method: "POST",
    body: new URLSearchParams({
      code: back.get("code"),
      client_id: client.client_id,
      client_secret: client.client_secret,
      redirect_uri: REDIRECT,
      grant_type: "authorization_code",
      code_verifier: verifier,
    }),
  });
  const tokens = await res.json().catch(() => ({}));
  if (!res.ok || !tokens.refresh_token || !tokens.access_token || !String(tokens.scope).split(" ").includes(SCOPE)) {
    stop("Google did not give access to the Business Profile (was its box ticked?). The site is as it was.");
  }

  // The listing is recognised by its number on Google Maps, never by a name.
  const pages = async (url, key) => {
    const all = [];
    for (let next = ""; next !== undefined; ) {
      const { status: code, body } = await get(`${url}${next && `&pageToken=${encodeURIComponent(next)}`}`, tokens.access_token);
      if (code === 429) stop(notApproved());
      if (code !== 200) stop(`Google answered ${code} ${body.error?.status ?? ""} to ${new URL(url).pathname}. The site is as it was.`);
      all.push(...(body[key] ?? []));
      next = body.nextPageToken;
    }
    return all;
  };
  const seen = [];
  let found;
  for (const account of await pages("https://mybusinessaccountmanagement.googleapis.com/v1/accounts?pageSize=20", "accounts")) {
    const locations = await pages(`https://mybusinessbusinessinformation.googleapis.com/v1/${account.name}/locations?pageSize=100&readMask=name,title,metadata`, "locations");
    seen.push(...locations.map((l) => l.title));
    const listing = locations.find((l) => new RegExp(`\\bcid=${CID}\\b`).test(l.metadata?.mapsUri ?? ""));
    if (listing) found ??= { account: account.name, ...listing };
  }
  if (!found) stop(`The ReaMed listing (cid ${CID}) is not among: ${seen.join(", ") || "none"}. The site is as it was.`);

  const stable = `${found.account}/${found.name}`;
  let location = stable;
  let { status: code, body } = await get(`https://mybusiness.googleapis.com/v4/${stable}/reviews?pageSize=1&fields=averageRating,totalReviewCount`, tokens.access_token);
  if (code !== 200) {
    console.log(`\nGoogle does not open its stable reviews method to this project (${code} ${body.error?.status ?? ""}).`);
    console.log("There is a newer one that gives the same two numbers. Google still calls it a test version and may change it with 30 days' notice;");
    console.log("if it stops, the site keeps the last known numbers.");
    if (!(await yes("Use it?"))) stop("The site is as it was.");
    gcloud(["services", "enable", "businessprofilereviews.googleapis.com"]);
    location = found.name;
    ({ status: code, body } = await get(`https://businessprofilereviews.googleapis.com/v1alpha/${location}/reviewSummary`, tokens.access_token));
    if (code !== 200) stop(`Google answered ${code} ${body.error?.status ?? ""}. The site is as it was; a service just turned on can need a few minutes, then run this again.`);
  }
  const rating = { rating: body.averageRating, count: body.totalReviewCount ?? body.reviewCount };
  if (!(rating.rating >= 1 && rating.count >= 1)) stop("Google gave no rating for the listing. The site is as it was.");
  console.log(`\n${found.title}: ${rating.rating}, ${rating.count} reviews.`);
  rl.close();

  const key = JSON.stringify({ clientId: client.client_id, clientSecret: client.client_secret, refreshToken: tokens.refresh_token, location });
  if (tried(["secrets", "describe", SECRET])) gcloud(["secrets", "versions", "add", SECRET, "--data-file=-"], key);
  else gcloud(["secrets", "create", SECRET, "--replication-policy=automatic", "--data-file=-"], key);
  const version = gcloud(["secrets", "versions", "describe", "latest", `--secret=${SECRET}`, "--format=value(name)"]).split("/").pop();
  const runs =
    gcloud(["run", "services", "describe", SERVICE, `--region=${REGION}`, "--format=value(spec.template.spec.serviceAccountName)"]) ||
    `${gcloud(["projects", "describe", PROJECT, "--format=value(projectNumber)"])}-compute@developer.gserviceaccount.com`;
  gcloud(["secrets", "add-iam-policy-binding", SECRET, `--member=serviceAccount:${runs}`, "--role=roles/secretmanager.secretAccessor", "--condition=None"]);
  gcloud(["run", "services", "update", SERVICE, `--region=${REGION}`, `--update-secrets=GOOGLE_RATING_ACCESS=${SECRET}:${version}`]);

  const site = await shown();
  const live = site?.rating === Math.round(rating.rating * 10) / 10 && site.count === rating.count;
  console.log(live ? `Connected. reamed.lt shows the same and asks Google again once a day.` : `The key is connected, but reamed.lt still shows ${site?.rating ?? "nothing"}, ${site?.count ?? 0}. In a minute run: node scripts/cloud-google-rating.mjs status`);
}

const command = process.argv[2] ?? "connect";
const commands = { connect, status, off };
if (!Object.hasOwn(commands, command)) stop("usage: node scripts/cloud-google-rating.mjs [connect|status|off]");
try {
  await commands[command]();
} catch (error) {
  // gcloud's own words, without the command line: it can carry a token.
  stop(String(error.stderr || error.message).trim());
}
