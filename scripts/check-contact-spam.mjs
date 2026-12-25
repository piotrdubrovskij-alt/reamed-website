// Checks the site forms' spam rules (src/lib/contact/spam.ts) and the letter (letter.ts) on the spam that actually
// came to info@reamed.lt (Jun–Nov 2026) and on ordinary requests made up in the same shape. No patient data here.
// Run: node scripts/check-contact-spam.mjs   (Node 22.18+ reads the .ts files directly)
import assert from "node:assert/strict";
import { SPAM_THRESHOLD, spamVerdict } from "../src/lib/contact/spam.ts";
import { displayName, fromWithName, flaggedLetter, letterSubject, letterText, withoutLinks } from "../src/lib/contact/letter.ts";
import { ContactLimits, FLAGGED_PER_DAY, LETTERS_PER_DAY, PER_CONTACT } from "../src/lib/contact/limits.ts";
import { flagReason, isLithuanianPhone } from "../src/lib/contact/triage.ts";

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


// ---------------------------------------------------------------------------
// The mark «Įtartina» (triage.ts, Piotr 25.12.2026). The first five are the letters of 11–25 December 2026 by their wording;
// names, addresses and numbers are invented.
// ---------------------------------------------------------------------------
const flagged = [
  { name: "Anna", email: "anna.k@example.com", phone: "+44 7700 900123", message: "I might not answer, if anything, write to me on WhatsApp" },
  { name: "Mila", email: "anna.k@example.com", phone: "+44 7700 900456", message: "If I don't reply, please send a message via WhatsApp" },
  { name: "Ольга", email: "olga@example.com", phone: "+7 900 000 00 00", message: "напишите мне в Ватсапп" },
  { name: "Kira", email: "kira@example.com", phone: "+49 1512 0000000", message: "Hello, if I don't answer your call please message me on MAX or WhatsApp" },
  { name: "Lena", email: "xqzvkw73hd@example.com", phone: "+48 600 000 000", message: "If you can't reach me by phone, message me on MAX or WhatsApp" },
  // Other wordings, spellings and languages of the same letter.
  { name: "Eva", phone: "+44 7700 900789", message: "Drop me a line on Telegram, I rarely pick up." },
  { name: "Eva", phone: "+44 7700 900789", message: "Hi! Phone is off most of the day. Whats App is better 😊" },
  { name: "Eva", phone: "+44 7700 900789", message: "pls text wh@tsapp" },
  { name: "Eva", phone: "+44 7700 900789", message: "My WhаtsАpp works, the phone does not" },
  { name: "Eva", phone: "+44 7700 900789", message: "Could you message me? Viber please" },
  { name: "Eva", phone: "+44 7700 900789", message: "In case of no answer just text me" },
  { name: "Eva", phone: "+44 7700 900789", message: "Can you massage me on WhatsApp" },
  { name: "Ира", phone: "+7 900 000 00 00", message: "Если не отвечу, напишите в телеграм" },
  { name: "Ира", phone: "+7 900 000 00 00", message: "Добрый день! Лучше вотсап или в максе, трубку не беру" },
  { name: "Ira", phone: "+371 20000000", message: "Jei neatsiliepsiu, parašykite man į WhatsApp" },
  { name: "Ira", phone: "", message: "write me wa.me/447700900123" },
  { name: "Ira WhatsApp", phone: "+44 7700 900789", message: "" },
  { name: "Eva", phone: "+44 7700 900789", message: "Text me in the app MAX please" },
  { name: "Eva", phone: "+44 7700 900789", message: "Not able to talk now, send me sms" },
  { name: "Eva", phone: "+44 7700 900789", message: "Hey, are you there? whatsapp me" },
  { name: "Ира", phone: "+7 900 000 00 00", message: "Звонок может не пройти, лучше в ТГ" },
  { name: "Mark", phone: "", message: "We can put your clinic on the first page of Google, SEO and backlinks included." },
  { name: "Mark", phone: "", message: "Look at this http://example.com/offer" },
];

const delivered = [
  // Foreign numbers, messengers, three languages: with a word about why they write, no mark.
  { name: "John", phone: "+44 7700 900123", message: "Hi, I'd like to book an appointment for lower back pain. I might not answer, please write on WhatsApp." },
  { name: "Kate", phone: "+1 202 555 0123", message: "How much is the first visit? WhatsApp is best for me" },
  { name: "Tom", phone: "+49 1512 0000000", message: "ACL surgery three weeks ago, can I start with you? If you can't reach me by phone, message me on MAX or WhatsApp" },
  { name: "Max", phone: "+44 7700 900123", message: "My son Max plays hockey and twisted his ankle" },
  { name: "Ирина", phone: "+7 900 000 00 00", message: "Здравствуйте, хочу записаться на массаж, напишите мне в Ватсапп" },
  { name: "Олег", phone: "+375 29 0000000", message: "Сколько стоит консультация? Если не отвечу, пишите в телеграм" },
  { name: "Анна", phone: "+380 50 0000000", message: "Болит шея, можно к вам? Вайбер на этом номере" },
  { name: "Rasa", phone: "+370 600 00000", message: "Skauda kelį po operacijos, geriausia rašyti į Viber" },
  { name: "Rasa", phone: "+44 7700 900123", message: "Noriu užsiregistruoti pas Kotryną, parašykite į WhatsApp" },
  { name: "Rasa", phone: "860000000", message: "Jei neatsiliepsiu, parašykite SMS" },
  { name: "Rasa", phone: "+44 7700 900123", time: "Pirmadieniais po 17 val.", message: "Rašykite į WhatsApp" },
  { name: "Ann", phone: "+44 7700 900123", time: "any morning", message: "WhatsApp please" },
  { name: "Ann", phone: "", message: "Do you work with people after a stroke? I am on WhatsApp." },
  { name: "Ania", phone: "+48 600 000 000", message: "Dzień dobry, boli mnie kręgosłup, proszę o kontakt przez WhatsApp" },
  { name: "Rasa", phone: "+370 600 00000", message: "Sveiki, reikia pagalbos vaikui, sulaužė ranką. Viber" },
  { name: "Ира", phone: "+7 900 000 00 00", message: "У мужа протрузия, немеет нога. Напишите в WhatsApp" },
  { name: "Ann", phone: "+44 7700 900123", message: "I'm a tourist, twisted my leg skiing. WhatsApp" },
  // Short requests without a messenger, whatever the number.
  { name: "Ann", phone: "+44 7700 900123", message: "Please call me" },
  { name: "Petras", phone: "+370 600 00000", message: "" },
  { name: "Ира", phone: "+7 900 000 00 00", message: "Перезвоните, пожалуйста" },
  { name: "Ann", phone: "", message: "Where can I leave the car? I found www.reamed.lt/kontaktai but no answer there" },
];

const triage = (r) => flagReason({ email: "a@example.com", phone: "", time: "", ...r });
for (const r of flagged) assert.ok(triage(r), `should be marked: ${JSON.stringify(r)}`);
for (const r of [...delivered, ...people]) assert.equal(triage(r), null, `should not be marked: ${JSON.stringify(r)}`);

for (const p of ["+370 600 00000", "00370 600 00000", "8 600 00000", "0600 00000", "60000000"]) assert.ok(isLithuanianPhone(p), p);
for (const p of ["+44 7700 900123", "+48 600 000 000", "+371 20000000", ""]) assert.ok(!isLithuanianPhone(p), p);

// The marked letter: subject, explained, links dead, the person's words kept.
const note = flaggedLetter({ subject: "Klausimas iš svetainės — Eva", text: "See http://x.example/a and wa.me/44\n" }, "contact-only");
assert.ok(note.subject.startsWith("[Įtartina] "));
assert.ok(note.text.includes("hxxp://x[.]example/a and wa[.]me/44") && !/https?:\/\//.test(note.text));

for (const link of [
  "http://example.com/a", "HTTPS://Example.com", "www.example.com", "example.com/offer", "telegram.me/x", "t.me/x",
  "пример.рф", "ftp://example.com", "sub.shop.example.co.uk/p?x=1", "xn--e1afmkfd.xn--p1ai", "a@example.com", "http://203.0.113.5/x",
]) {
  const dead = withoutLinks(`see ${link} now`);
  assert.ok(!/(?:https?|ftp):\/\/|[\p{L}\p{N}]\.\p{L}{2,}/iu.test(dead), `still a link: ${dead}`);
}
assert.equal(withoutLinks("Tel. +370 600 00000. Kaina 60.50 €."), "Tel. +370 600 00000. Kaina 60.50 €.");

// Limits: one letter a token, repeats marked, suspicious ones cannot take all the places.
const long = "I saw your page and would like to know about treatment for my knee.";
const one = { tokenId: "t1", name: "A", email: "a@example.com", phone: "", message: long, time: "" };
const now = 1_800_000_000_000;
let l = new ContactLimits();
assert.equal(l.tokenUse(one), "new");
l.remember(one, now);
assert.equal(l.tokenUse(one), "same");
assert.equal(l.tokenUse({ ...one, message: "other" }), "other");
assert.ok(!l.isRepeat({ ...one, tokenId: "t2" }, now), "the same person may write again");
assert.ok(l.isRepeat({ ...one, email: "b@example.com" }, now), "the same text from another address");
assert.ok(!l.isRepeat({ ...one, email: "b@example.com" }, now + 25 * 3600_000), "forgotten after a day");
for (let i = 1; i < PER_CONTACT; i++) l.remember({ ...one, message: `m${i}` }, now);
assert.ok(l.isRepeat({ ...one, message: "one more" }, now));
l = new ContactLimits();
const took = (n, mark) => Array.from({ length: n }, () => l.reserve(mark, now)).filter(Boolean).length;
assert.equal(took(50, true), FLAGGED_PER_DAY);
assert.equal(took(50, false), LETTERS_PER_DAY - FLAGGED_PER_DAY, "real requests keep their places");
assert.equal(l.reserve(false, now), false);
assert.equal(l.reserve(false, now + 25 * 3600_000), true);

console.log(
  `ok: ${spam.length} spam refused, ${flagged.length} marked, ${delivered.length + people.length} requests arrive unmarked, limits and letter format as expected`,
);
