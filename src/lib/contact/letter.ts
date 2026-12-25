/**
 * The letter the clinic receives from the site's forms (decision of Piotr 30.11.2026): it should read like an e-mail
 * from the person, not like a coloured form. Plain text, black on white: the request first, then who wrote and how to
 * reach them. The sender's name is the person's name ("Jonas Jonaitis (reamed.lt)"), Reply-To is their address, so
 * «Atsakyti» in Gmail writes straight to them and the thread goes on as ordinary mail.
 *
 * The From address itself stays the site's (RESEND_FROM or Resend's test sender): mail "from" a patient's own Gmail
 * would fail SPF/DMARC and land in spam or be refused.
 */

import type { FlagReason } from "./triage";

export type LetterInput = {
  kind: "question" | "booking";
  lang: "lt" | "en";
  name: string;
  email: string;
  phone: string;
  message: string;
  time: string;
  contact: "phone" | "email";
};

const words = {
  lt: {
    questionSubject: "Klausimas iš svetainės",
    bookingSubject: "Registracija vizitui",
    noMessage: "(Žinutės nėra.)",
    time: "Pageidaujamas laikas",
    phone: "Tel.",
    byPhone: "Susisiekti: telefonu",
    byEmail: "Susisiekti: el. paštu",
    form: "Forma",
  },
  en: {
    questionSubject: "Question from the website",
    bookingSubject: "Appointment request",
    noMessage: "(No message.)",
    time: "Preferred time",
    phone: "Phone",
    byPhone: "Contact: by phone",
    byEmail: "Contact: by e-mail",
    form: "Form",
  },
} as const;

/** One line, no control characters: for headers and the signature lines. */
export function oneLine(value: string): string {
  return value.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim();
}

/** The person's text: keeps their line breaks, drops other control characters and runs of blank lines. */
export function body(value: string): string {
  return value
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** "Jonas Jonaitis (reamed.lt)" as a display name: no quotes or angle brackets that could break the header. */
export function displayName(name: string): string {
  const clean = oneLine(name).replace(/["<>\\,;:@]/g, "").slice(0, 60).trim();
  return clean ? `${clean} (reamed.lt)` : "reamed.lt";
}

/** The address part of `Name <addr>` or a bare address. */
export function addressOf(from: string): string | null {
  const m = from.match(/<([^<>\s]+@[^<>\s]+)>/) ?? from.trim().match(/^([^<>\s]+@[^<>\s]+)$/);
  return m ? m[1] : null;
}

/** The person's name in front of the site's sending address. */
export function fromWithName(name: string, configuredFrom: string): string {
  const address = addressOf(configuredFrom);
  if (!address) return configuredFrom;
  return `"${displayName(name)}" <${address}>`;
}

export function letterSubject(input: Pick<LetterInput, "kind" | "lang" | "name">): string {
  const w = words[input.lang];
  // The name stays in the subject: Gmail threads letters with one subject from one sender, and every form letter
  // leaves from the same address, so without it two people's requests could fall into one thread.
  const head = input.kind === "question" ? w.questionSubject : w.bookingSubject;
  return oneLine(`${head} — ${oneLine(input.name).slice(0, 100)}`);
}

export function letterText(input: LetterInput): string {
  const w = words[input.lang];
  const parts: string[] = [];
  const message = body(input.message);
  const time = oneLine(input.time);

  parts.push(message || (time ? "" : w.noMessage));
  if (time) parts.push(`${w.time}: ${time}`);

  const signature = [oneLine(input.name)];
  if (input.phone) signature.push(`${w.phone} ${oneLine(input.phone)}`);
  if (input.email) signature.push(oneLine(input.email));
  if (input.kind === "booking") signature.push(input.contact === "phone" ? w.byPhone : w.byEmail);
  signature.push(`${w.form}: reamed.lt/${input.kind === "question" ? "kontaktai" : "registracija"}`);

  return `${parts.filter(Boolean).join("\n\n")}\n\n-- \n${signature.join("\n")}\n`;
}

const flagWhy: Record<FlagReason, string> = {
  "contact-only": "prašoma parašyti ar paskambinti, bet nieko nepasakyta apie vizitą, gydymą ar kainą",
  advert: "panašu į reklamą",
  link: "yra nuoroda, bet nieko apie vizitą ar gydymą",
  repeat: "toks pats tekstas jau atėjo iš kito adreso arba šiandien iš šio žmogaus gauta daug laiškų",
};

/**
 * Mail programs make a link of "http://…" and also of a bare "example.com/offer" or "пример.рф". Every address gets
 * brackets, "example[.]com": still readable, no longer a link. The sender's e-mail loses its link too; «Atsakyti» uses
 * Reply-To, so an answer still goes to them. Our own line «Forma: reamed.lt/…» is in brackets as well, harmlessly.
 */
export function withoutLinks(text: string): string {
  return text
    .normalize("NFKC")
    .replace(/http(s?):\/\//gi, "hxxp$1://")
    .replace(/(?<!hxxps?):\/\//gi, "[:]//")
    .replace(/(?<=[\p{L}\p{N}_-])\.(?=(?:[\p{L}\p{N}-]+\.)*(?:\p{L}{2,}|xn--[a-z0-9-]+)(?![\p{L}\p{N}]))/gu, "[.]");
}

/**
 * The same letter marked as suspicious (Piotr 25.12.2026): «[Įtartina]» in front of the subject, the reason on top, and
 * links that cannot be clicked by accident. Always in Lithuanian, it is a note to the clinic.
 */
export function flaggedLetter(letter: { subject: string; text: string }, reason: FlagReason): { subject: string; text: string } {
  const text = withoutLinks(letter.text);
  return {
    subject: `[Įtartina] ${letter.subject}`,
    text:
      `Svetainės apsauga pažymėjo šią užklausą kaip įtartiną: ${flagWhy[reason]}.\n` +
      `Jei tai tikras pacientas, atsakykite į šį laišką kaip įprasta. Jei ne, neatsakykite ir nerašykite nurodytu numeriu.\n\n` +
      `----------\n\n${text}`,
  };
}
