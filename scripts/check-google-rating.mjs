// Checks the daily reading of the Google rating (src/lib/google-rating.ts) against a stand-in for Google on this
// machine, and the Lithuanian words beside the number. Nothing is sent to Google, no real key is needed.
// Run: node scripts/check-google-rating.mjs   (Node 22.18+ reads the .ts files directly)
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { formatRating, reviewsCountLabel } from "../src/components/reviews/format.ts";
import { googleRating, readAccess } from "../src/lib/google-rating.ts";

const HOUR = 60 * 60 * 1000;
const secret = { clientId: "test-client", clientSecret: "test-client-secret", refreshToken: "test-refresh-token", location: "accounts/11/locations/22" };
const fallback = { rating: 5, count: 58, updated: "2027-01-02" };

// The stand-in: `google` says how it behaves, `asked` counts what came.
let google = {};
let asked = { token: 0, reviews: 0 };
const server = createServer(async (req, res) => {
  const url = new URL(req.url, "http://127.0.0.1");
  const json = (status, body) => res.writeHead(status, { "Content-Type": "application/json" }).end(JSON.stringify(body));
  if (google.silent) return; // accepts the connection and never answers
  if (req.method === "POST" && url.pathname === "/token") {
    asked.token += 1;
    let text = "";
    for await (const chunk of req) text += chunk;
    const form = Object.fromEntries(new URLSearchParams(text));
    assert.deepEqual(form, {
      client_id: secret.clientId,
      client_secret: secret.clientSecret,
      refresh_token: secret.refreshToken,
      grant_type: "refresh_token",
    });
    return google.revoked ? json(400, { error: "invalid_grant", error_description: "Token has been revoked." }) : json(200, { access_token: "test-access", expires_in: 3599 });
  }
  asked.reviews += 1;
  assert.equal(req.headers.authorization, "Bearer test-access");
  if (google.status) return json(google.status, { error: { code: google.status, status: google.code, message: "test" } });
  if (url.pathname === "/v4/accounts/11/locations/22/reviews") {
    assert.equal(url.search, "?pageSize=1&fields=averageRating,totalReviewCount", "only the two numbers are asked for");
    return json(200, google.body ?? { averageRating: google.rating, totalReviewCount: google.count });
  }
  if (url.pathname === "/v1alpha/locations/22/reviewSummary") {
    return json(200, { name: "locations/22/reviewSummary", averageRating: google.rating, reviewCount: google.count });
  }
  json(404, { error: { code: 404, status: "NOT_FOUND" } });
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const origin = `http://127.0.0.1:${server.address().port}`;

function site(access = secret) {
  const clock = { now: Date.parse("2027-01-02T08:00:00Z") };
  const logged = [];
  asked = { token: 0, reviews: 0 };
  return { clock, logged, current: googleRating({ fallback, access, origin, now: () => clock.now, log: (m) => logged.push(m) }) };
}

// Access: both forms of the listing's name; anything half-filled counts as no access.
assert.deepEqual(readAccess(JSON.stringify(secret)), secret);
assert.ok(readAccess(JSON.stringify({ ...secret, location: "locations/22" })));
for (const bad of [undefined, "", " \n", "{", "null", "[]", JSON.stringify({ ...secret, refreshToken: "" }), JSON.stringify({ ...secret, location: "ReaMed" }), JSON.stringify({ ...secret, location: "accounts/11/locations/22/../../33" })]) {
  assert.equal(readAccess(bad), null, `accepted: ${bad}`);
}

// Without access the numbers checked by hand stay and nobody is asked.
{
  const { current, logged } = site(null);
  assert.deepEqual(await current(), fallback);
  assert.deepEqual([asked, logged], [{ token: 0, reviews: 0 }, []]);
}

// Once a day, one question however many visitors come at once; the next day again.
google = { rating: 4.94, count: 61 };
{
  const { current, clock, logged } = site();
  const first = await Promise.all(Array.from({ length: 50 }, () => current()));
  for (const answer of first) assert.deepEqual(answer, { rating: 4.9, count: 61, updated: "2027-01-02" });
  clock.now += 23 * HOUR;
  google.count = 62;
  assert.equal((await current()).count, 61);
  assert.deepEqual(asked, { token: 1, reviews: 1 });
  clock.now += HOUR;
  assert.deepEqual(await current(), { rating: 4.9, count: 62, updated: "2027-01-03" });
  assert.deepEqual([asked, logged], [{ token: 2, reviews: 2 }, []]);

  // Google goes away: yesterday's numbers stay, the next try comes an hour later, and the numbers return by themselves.
  clock.now += 24 * HOUR;
  google = { status: 503, code: "UNAVAILABLE", count: 63 };
  assert.equal((await current()).count, 62);
  clock.now += HOUR - 1;
  assert.equal((await current()).count, 62);
  assert.equal(asked.reviews, 3, "one try an hour while Google is away");
  google = { rating: 5, count: 63 };
  clock.now += 1;
  assert.deepEqual(await current(), { rating: 5, count: 63, updated: "2027-01-04" });
  assert.deepEqual(logged, ["google-rating: reviews 503 UNAVAILABLE; the last known numbers stay, next try in an hour"]);

  // Google's own rule: what it gave is not shown for longer than 30 days.
  google = { status: 503 };
  clock.now += 30 * 24 * HOUR;
  assert.equal((await current()).count, 63);
  clock.now += 1;
  assert.deepEqual(await current(), fallback);
}

// Every kind of failure from the very start: the numbers checked by hand, and a log line without any key in it.
for (const [name, behaviour] of Object.entries({
  "access taken back": { revoked: true },
  "no quota": { status: 429, code: "RESOURCE_EXHAUSTED" },
  "not enabled": { status: 403, code: "PERMISSION_DENIED" },
  "listing not verified": { rating: 0, count: 0 },
  "no reviews": { body: {} },
  "a word instead of a number": { body: { averageRating: "5", totalReviewCount: "61" } },
  "out of range": { rating: 7, count: 61 },
  "half a review": { rating: 5, count: 1.5 },
  "no answer at all": { silent: true },
})) {
  google = behaviour;
  const { current, logged } = site();
  const started = Date.now();
  assert.deepEqual(await current(), fallback, name);
  assert.ok(Date.now() - started < 7000, `${name}: waited too long`);
  assert.equal(logged.length, 1, name);
  for (const key of [secret.clientId, secret.clientSecret, secret.refreshToken, "test-access"]) assert.ok(!logged[0].includes(key), name);
}

// The newer summary, for a listing stored as locations/…
google = { rating: 4.8, count: 101 };
{
  const { current } = site({ ...secret, location: "locations/22" });
  assert.deepEqual(await current(), { rating: 4.8, count: 101, updated: "2027-01-02" });
}

server.close();
server.closeAllConnections();

// «1 atsiliepimas», «2 atsiliepimai», «10 atsiliepimų»…
const words = {
  atsiliepimas: [1, 21, 31, 61, 101, 121, 1001],
  atsiliepimai: [2, 9, 22, 29, 55, 58, 59, 62, 102, 199],
  atsiliepimų: [10, 11, 12, 19, 20, 30, 60, 100, 110, 111, 119, 211, 1011],
};
for (const [word, numbers] of Object.entries(words)) {
  for (const n of numbers) assert.equal(reviewsCountLabel(n, "lt"), `${n} ${word} „Google“`);
}
assert.deepEqual([formatRating(5, "lt"), formatRating(4.9, "lt"), formatRating(4.9, "en")], ["5,0", "4,9", "4.9"]);

console.log("google rating: ok");
