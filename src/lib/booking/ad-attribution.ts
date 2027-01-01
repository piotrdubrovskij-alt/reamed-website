// One ReaMed search campaign. This is a declared source, not proof of a paid click.
// Never store a Google click ID, a URL, a search term, a person or an order here.
const CAMPAIGN = "22980271360";
const STORAGE = "reamed-ads-v1";
const LIFETIME = 30 * 60 * 1000;
// Keep in sync with the clinic's allow-list. A new creative needs an explicit
// entry in both places; no matching by campaign or by ad group alone.
const ADS = new Map([
  ["206516771967", ["834614875145", "834481798746"]],
  ["206516772127", ["834614875148"]],
  ["206516772167", ["834614875151"]],
  ["206516772207", ["834614875154"]],
  ["206516772367", ["834614875157"]],
]);
export const ADS_HEADER = "X-Reamed-Ads";

function encode(campaign: string, group: string, ad: string): string | null {
  if (campaign !== CAMPAIGN || !ADS.get(group)?.includes(ad)) return null;
  return `v1.${campaign}.${group}.${ad}`;
}

/** Recheck on the server too. A malformed or repeated header is simply omitted. */
export function validAdsHeader(value: string | null): string | null {
  if (!value || value.length > 54) return null;
  const [version, campaign, group, ad] = value.split(".");
  return version === "v1" && encode(campaign, group, ad) === value ? value : null;
}

const fields = ["rm_campaign", "rm_group", "rm_ad"];
function landing(params: URLSearchParams) {
  if (fields.some((key) => params.getAll(key).length !== 1)) return null;
  if (params.getAll("utm_source").some((v) => !/^google$/i.test(v))) return null;
  if (params.getAll("utm_medium").some((v) => !/^(cpc|ppc|paidsearch)$/i.test(v))) return null;
  for (const key of params.keys()) {
    if (/^rm_/i.test(key) && !fields.includes(key)) return null;
    if (/^(fbclid|msclkid|ttclid|yclid)$/i.test(key)) return null;
  }
  return encode(params.get(fields[0])!, params.get(fields[1])!, params.get(fields[2])!);
}

/** The query this visit came with. The form of a service page on a page of its own (/rezervacija/paslauga/<slug>), opened
 * by a press before the service page's script could add the tags to its links, has no query of the ad: then it is the query
 * of the service page it was opened from. */
export function arrivalQuery(): URLSearchParams {
  const here = new URL(window.location.href);
  if (!marked(here.searchParams) && document.referrer) {
    const from = new URL(document.referrer);
    const service = /^\/paslaugos\/([^/]+)$/.exec(from.pathname)?.[1];
    if (from.origin === here.origin && here.pathname === `/rezervacija/paslauga/${service}`) return from.searchParams;
  }
  return here.searchParams;
}

/** The approved tags for the address of that form page: a new tab gets no session storage, and consent may be
 * given only there. Nothing else of the query goes along, the Google click ID neither. */
export function adTags(): string {
  const params = arrivalQuery();
  return landing(params) ? fields.map((key) => `${key}=${params.get(key)}`).join("&") : "";
}

/** Only a yes/no answer for the consented landing view. Never export the tags to GA. */
export function isApprovedAd(params: URLSearchParams) {
  return landing(params) !== null;
}

function marked(params: URLSearchParams) {
  for (const key of params.keys()) {
    if (/^(rm_|utm_|gad_|gclid$|gbraid$|wbraid$|fbclid$|msclkid$|ttclid$|yclid$)/i.test(key)) return true;
  }
  return false;
}

let expiry: number | undefined;
function forget() {
  window.clearTimeout(expiry);
  window.sessionStorage.removeItem(STORAGE);
}

function current(): string | null {
  const raw = window.sessionStorage.getItem(STORAGE);
  if (!raw) return null;
  const [expires, token, ...extra] = raw.split(":");
  const remaining = Number(expires) - Date.now();
  if (!extra.length && /^\d{13}$/.test(expires) && remaining > 0 && remaining <= LIFETIME && validAdsHeader(token)) {
    window.clearTimeout(expiry);
    expiry = window.setTimeout(() => {
      try {
        forget();
      } catch {
        // Storage can become unavailable between capture and expiry.
      }
    }, remaining);
    return token;
  }
  forget();
  return null;
}

/** Called on a real document entry and when the visitor answers the consent banner.
 * A reload or history traversal must never start another 30-minute window. */
export function captureAds(granted: boolean) {
  try {
    if (!granted) return forget();
    const url = new URL(window.location.href);
    const nav = window.performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    const revisiting = nav?.type === "reload" || nav?.type === "back_forward";
    if (/^\/(rezervacija\/(?!paslauga\/)[^/]|dovanu-kuponas(?:\/|$))/.test(url.pathname) ||
        url.searchParams.has("order") || url.searchParams.has("result") || url.searchParams.has("t")) {
      return forget();
    }
    const query = arrivalQuery();
    const token = landing(query);
    if (revisiting) {
      if (current() !== token && marked(query)) forget();
      return;
    }
    if (token) {
      if (current() !== token) {
        forget();
        window.sessionStorage.setItem(STORAGE, `${Date.now() + LIFETIME}:${token}`);
        current();
      }
      return;
    }
    if (marked(query) || !document.referrer || new URL(document.referrer).origin !== url.origin) {
      return forget();
    }
    current();
  } catch {
    // Booking must work even when storage is disabled.
  }
}

/** Recheck consent and the deadline at the point where a visit order is created. */
export function adsForHold(granted: boolean): string | null {
  try {
    if (granted) {
      const token = current();
      const params = new URLSearchParams(window.location.search);
      if (!marked(params) || landing(params) === token) return token;
    }
    forget();
  } catch {
    // Analytics cannot block an order.
  }
  return null;
}
