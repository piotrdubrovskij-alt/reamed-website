import { createHash } from "node:crypto";

/**
 * How many letters the forms may send, and what was already sent (Piotr 25.12.2026). The clinic's booking letters
 * leave through the same Resend account, so a flood through a form must not use up its daily quota.
 *
 * Kept in the memory of one Cloud Run instance: a second instance counts for itself and a restart begins anew. The
 * one thing that holds across instances is one letter per form token, through Resend's idempotency key (route.ts).
 * Only hashes are kept, for a day.
 */

const DAY = 24 * 60 * 60 * 1000;

/** Letters a day from both forms (Piotr 25.12.2026); after that the form shows the clinic's phone. */
export const LETTERS_PER_DAY = 30;
/** Of them marked as suspicious at most: a flood of those must not take the places of real patients. */
export const FLAGGED_PER_DAY = 10;
/** Letters a day from one e-mail or phone; the next ones are marked. */
export const PER_CONTACT = 3;

const MAX_ENTRIES = 5000;

const hash = (value: string) => createHash("sha256").update(value).digest("base64url").slice(0, 22);
const squash = (value: string) => value.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

export type Sent = { tokenId: string; name: string; email: string; phone: string; message: string; time: string };

export class ContactLimits {
  private letters: { at: number; flagged: boolean }[] = [];
  private contacts = new Map<string, number[]>();
  private texts = new Map<string, { contact: string; at: number }>();
  private tokens = new Map<string, { content: string; at: number }>();

  private contactKeys(s: Sent): string[] {
    const digits = s.phone.replace(/\D/g, "").slice(-8);
    return [hash(`e:${s.email.toLowerCase()}`), ...(digits.length === 8 ? [hash(`p:${digits}`)] : [])];
  }

  private content(s: Sent): string {
    return hash([s.name, s.email, s.phone, s.message, s.time].join("\u0000"));
  }

  /** A token already used here: "same" is the same letter sent again (a double click), "other" needs a new token. */
  tokenUse(s: Sent): "new" | "same" | "other" {
    const used = this.tokens.get(s.tokenId);
    if (!used) return "new";
    return used.content === this.content(s) ? "same" : "other";
  }

  /** The same longer text from another address, or too many letters from one person today. */
  isRepeat(s: Sent, now = Date.now()): boolean {
    const keys = this.contactKeys(s);
    if (keys.some((k) => (this.contacts.get(k) ?? []).filter((t) => now - t < DAY).length >= PER_CONTACT)) return true;
    const text = squash(s.message);
    // Short ones ("Noriu užsiregistruoti") are the same for many people.
    if (text.length < 40) return false;
    const seen = this.texts.get(hash(`t:${text}`));
    return Boolean(seen && now - seen.at < DAY && seen.contact !== keys[0]);
  }

  /** Takes a place in the day's budget; false when there is none left. */
  reserve(flagged: boolean, now = Date.now()): boolean {
    this.letters = this.letters.filter((l) => now - l.at < DAY);
    if (this.letters.length >= LETTERS_PER_DAY) return false;
    if (flagged && this.letters.filter((l) => l.flagged).length >= FLAGGED_PER_DAY) return false;
    this.letters.push({ at: now, flagged });
    return true;
  }

  /** After the letter has left. */
  remember(s: Sent, now = Date.now()): void {
    this.clean(now);
    this.tokens.set(s.tokenId, { content: this.content(s), at: now });
    const keys = this.contactKeys(s);
    for (const k of keys) this.contacts.set(k, [...(this.contacts.get(k) ?? []).filter((t) => now - t < DAY), now]);
    const text = squash(s.message);
    if (text) this.texts.set(hash(`t:${text}`), { contact: keys[0], at: now });
  }

  private clean(now: number): void {
    if (this.tokens.size + this.texts.size + this.contacts.size < MAX_ENTRIES) return;
    for (const [k, v] of this.tokens) if (now - v.at >= DAY) this.tokens.delete(k);
    for (const [k, v] of this.texts) if (now - v.at >= DAY) this.texts.delete(k);
    for (const [k, v] of this.contacts) if (v.every((t) => now - t >= DAY)) this.contacts.delete(k);
  }
}
