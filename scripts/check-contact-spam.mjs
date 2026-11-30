// Checks the site forms' spam rules (src/lib/contact/spam.ts) and the letter (letter.ts) on the spam that actually
// came to info@reamed.lt (Jun–Nov 2026) and on ordinary requests made up in the same shape. No patient data here.
// Run: node scripts/check-contact-spam.mjs   (Node 22.18+ reads the .ts files directly)
import assert from "node:assert/strict";
import { SPAM_THRESHOLD, spamVerdict } from "../src/lib/contact/spam.ts";
import { displayName, fromWithName, letterSubject, letterText } from "../src/lib/contact/letter.ts";

const spam = [
  { name: "HdIntObJdHIBbdJE", email: "o.teze.r.adu.d08@gmail.com", message: "NZeXbwNBxqrnoroW" },
  { name: "tRjHnACRQWksCcaWnfGb", email: "a.woxu.huh.u.ru.v65@gmail.com", message: "kLmQwErTyUiOpAsDfG" },
  { name: "aPhbktHEvOAYXcwkf", email: "tolum.ebi30@gmail.com", message: "xQwErTbNmLkJhGfDsA" },
  { name: "VarjnEjOmTOowNczUOTaRgG", email: "pevaciheko.hu88@gmail.com", message: "" },
  { name: "qTHnHYdOoAFCEimMcZ", email: "u.f.evor.ikuk5.34@gmail.com", time: "DJJlYaTDOCVZkpGGGkfKAw", message: "uihcZmNOfXcpKGONVsPth" },
  { name: "TWlfhkGRVJXgovJP", email: "bebo.d.inu.2.9.9@gmail.com", message: "" },
  { name: "Mark", email: "seo@example.com", message: "Get #1 on Google https://a.example/1 https://b.example/2 https://c.example/3" },
  { name: "Jonas", email: "jonas@example.com", message: "!!!!!!" },
];

const people = [
  { name: "Jonas Jonaitis", email: "jonas.jonaitis@gmail.com", message: "Norėčiau užsiregistruoti pas kineziterapeutą, skauda nugarą." },
  { name: "AIVARAS", email: "aivaras.k@gmail.com", message: "" },
  { name: "Dovil4", email: "dovile@example.lt", message: "Noriu užsiregistruoti" },
  { name: "Светлана", email: "svetlana@mail.ru", message: "Здравствуйте, можно записаться на массаж в субботу?" },
  { name: "Raminta Šumskaitė-Navickienė", email: "raminta@example.lt", time: "Pirmadieniais iki 14 val.", message: "" },
  { name: "Ben McDonald", email: "ben.mcdonald@gmail.com", message: "Do you treat ACL rehab after surgery? My MacBookPro sits next to me." },
  { name: "J. A. Smith", email: "j.a.smith@gmail.com", message: "Is there parking near the clinic? See www.reamed.lt/kontaktai" },
  { name: "Piotr", email: "p@example.com", message: "Proverka" },
];

for (const s of spam) {
  const v = spamVerdict({ time: "", ...s, token: "ok" });
  assert.ok(v.score >= SPAM_THRESHOLD, `spam passed: ${JSON.stringify(s)} → ${JSON.stringify(v)}`);
}
for (const p of people) {
  const v = spamVerdict({ time: "", ...p, token: "ok" });
  assert.ok(v.score < SPAM_THRESHOLD, `person refused: ${JSON.stringify(p)} → ${JSON.stringify(v)}`);
}

// Token and trap alone are enough to stop a bot that writes normal-looking text.
const normal = people[0];
assert.ok(spamVerdict({ ...normal, token: "missing" }).score >= SPAM_THRESHOLD);
assert.ok(spamVerdict({ ...normal, token: "fast" }).score >= SPAM_THRESHOLD);
assert.ok(spamVerdict({ ...normal, token: "ok", trap: "x" }).score >= SPAM_THRESHOLD);

// The letter: the person's name as sender, plain text, request first.
assert.equal(displayName('Jonas "Bobby" <x@y>'), "Jonas Bobby xy (reamed.lt)");
assert.equal(fromWithName("Jonas Jonaitis", "ReaMed forma <onboarding@resend.dev>"), '"Jonas Jonaitis (reamed.lt)" <onboarding@resend.dev>');
assert.equal(fromWithName("Jonas", "forma@reamed.lt"), '"Jonas (reamed.lt)" <forma@reamed.lt>');
assert.equal(letterSubject({ kind: "booking", lang: "lt", name: "Jonas\r\nBcc: x" }), "Registracija vizitui — Jonas Bcc: x");

const text = letterText({
  kind: "booking",
  lang: "lt",
  name: "Jonas Jonaitis",
  email: "jonas@example.com",
  phone: "+370 600 00000",
  message: "Skauda nugarą.\r\n\r\n\r\n\r\nAr galima šeštadienį?",
  time: "Šeštadieniais",
  contact: "phone",
});
assert.equal(
  text,
  "Skauda nugarą.\n\nAr galima šeštadienį?\n\nPageidaujamas laikas: Šeštadieniais\n\n-- \nJonas Jonaitis\nTel. +370 600 00000\njonas@example.com\nSusisiekti: telefonu\nForma: reamed.lt/registracija\n",
);
assert.ok(
  letterText({ kind: "question", lang: "en", name: "Ann", email: "a@b.lt", phone: "", message: "", time: "", contact: "email" }).startsWith(
    "(No message.)\n\n-- \nAnn\na@b.lt\nForm: reamed.lt/kontaktai",
  ),
);

console.log(`ok: ${spam.length} spam refused, ${people.length} requests pass, letter format as expected`);
