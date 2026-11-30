/**
 * Spam signals for the site's two forms (/kontaktai question, /registracija request), decision of Piotr 30.11.2026.
 *
 * What actually arrives (info@reamed.lt, Jun–Nov 2026): a bot fills every field with random mixed-case letters —
 * name "HdIntObJdHIBbdJE", question "NZeXbwNBxqrnoroW", preferred time "DJJlYaTDOCVZkpGGGkfKAw" — with a Gmail address
 * full of dots ("o.teze.r.adu.d08@gmail.com") and a 10-digit foreign phone. Real requests never look like that.
 *
 * The rules stay narrow on purpose: a lost patient costs more than one junk letter. Each signal has a weight; the
 * request is refused (with a visible message and the clinic's phone) at SPAM_THRESHOLD. Pure functions, no I/O:
 * `node scripts/check-contact-spam.mjs` runs them on the real spam and on ordinary requests.
 */

export const SPAM_THRESHOLD = 2;

/** Seconds a person needs at least to fill a form; a bot posts within a second or two of the page loading. */
export const MIN_FILL_SECONDS = 3;

export type SpamInput = {
  name: string;
  email: string;
  message: string;
  time?: string;
  /** The hidden trap field: people never see it, bots fill every input. */
  trap?: string;
  /** Form token state from token.ts: "ok", "missing" (no or forged token), "fast" (sent too soon after loading). */
  token: "ok" | "missing" | "fast" | "expired";
};

export type SpamVerdict = { score: number; reasons: string[] };

const LETTERS = /\p{L}+/gu;

/**
 * "HdIntObJdHIBbdJE": a word with three or more capitals after its first letter and at least two places where a small
 * letter is followed by a capital. Real words have at most one or two such spots (McDonald, DeAndre, iPhone,
 * MacBookPro); words in capitals only (AIVARAS, UAB) have none.
 */
export function isRandomCaseWord(word: string): boolean {
  if (word.length < 6) return false;
  const chars = [...word];
  let innerCapitals = 0;
  let smallToCapital = 0;
  for (let i = 1; i < chars.length; i++) {
    const capital = chars[i] !== chars[i].toLowerCase();
    if (capital) innerCapitals++;
    const prevSmall = chars[i - 1] !== chars[i - 1].toUpperCase();
    if (capital && prevSmall) smallToCapital++;
  }
  return innerCapitals >= 3 && smallToCapital >= 2;
}

export function hasRandomCaseWord(text: string): boolean {
  return (text.match(LETTERS) ?? []).some(isRandomCaseWord);
}

/** 30+ letters in one piece with no space: nobody writes a question like that, random strings look exactly so. */
export function isOneLongToken(text: string): boolean {
  const t = text.trim();
  return t.length >= 30 && /^\p{L}+$/u.test(t);
}

export function countLinks(text: string): number {
  return (text.match(/\bhttps?:\/\/|\bwww\.|\b[a-z0-9-]+\.(?:com|net|org|info|biz|xyz|top|online|site|ru)\/\S*/gi) ?? [])
    .length;
}

/** "u.f.evor.ikuk5.34@gmail.com": Gmail ignores dots, so bots sprinkle them to make one inbox look like many. */
export function isDottedGmail(email: string): boolean {
  const [local, domain] = email.toLowerCase().split("@");
  if (!local || (domain !== "gmail.com" && domain !== "googlemail.com")) return false;
  return (local.match(/\./g) ?? []).length >= 3;
}

/** A question with no letters at all ("!!!", "12345") says nothing. */
export function hasNoLetters(text: string): boolean {
  return text.trim().length > 0 && !/\p{L}/u.test(text);
}

export function spamVerdict(input: SpamInput): SpamVerdict {
  const reasons: string[] = [];
  let score = 0;
  const add = (weight: number, reason: string) => {
    score += weight;
    reasons.push(reason);
  };

  if (input.trap && input.trap.trim()) add(3, "trap");
  if (input.token === "missing") add(2, "no-token");
  if (input.token === "fast") add(2, "too-fast");

  if (hasRandomCaseWord(input.name)) add(2, "name-random");
  if (hasRandomCaseWord(input.message) || isOneLongToken(input.message)) add(2, "message-random");
  if (input.time && hasRandomCaseWord(input.time)) add(2, "time-random");
  if (hasNoLetters(input.message)) add(2, "message-no-letters");

  const links = countLinks(input.message);
  if (links >= 3) add(2, "links");
  else if (links >= 1) add(1, "link");

  if (isDottedGmail(input.email)) add(1, "dotted-gmail");

  return { score, reasons };
}
