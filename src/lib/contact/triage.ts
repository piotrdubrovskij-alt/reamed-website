/**
 * Second look at a request that passed spam.ts: does it go to the clinic's inbox or to the quarantine label?
 * (Piotr 25.12.2026.)
 *
 * What arrived in December 2026 reads like a person: "If I don't reply, please message me on WhatsApp", with a foreign
 * number and nothing else. The aim is to make the clinic write to that number. Neither the messenger, nor the foreign
 * number, nor the language says anything by itself, patients have all three. What gives these letters away is that
 * they ask to be contacted and never say what about. So the rule is about what is missing: a request to write back
 * in a messenger is held only when the letter has no word about treatment, a visit, a price, a time or the clinic.
 *
 * Nothing is thrown away here: a held request is delivered to the same mailbox under another address (route.ts), so
 * the rule can be stricter than the refusals in spam.ts. Pure functions; `node scripts/check-contact-spam.mjs`.
 */

export type TriageInput = {
  name: string;
  email: string;
  phone: string;
  message: string;
  time: string;
};

export type HoldReason = "contact-only" | "advert" | "link" | "repeat" | "limit";

const CYRILLIC_LOOKALIKES: Record<string, string> = {
  а: "a", в: "b", с: "c", е: "e", н: "h", к: "k", м: "m", о: "o", р: "p", т: "t", х: "x", у: "y", і: "i",
};

/** Small letters, no diacritics or invisible characters, Cyrillic letters hidden inside a Latin word put right. */
export function normalize(text: string): string {
  return text
    .normalize("NFKC")
    .replace(/\p{Cf}/gu, "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[\p{L}@0-9]+/gu, (word) =>
      /[a-z]/.test(word) && /[а-я]/.test(word) ? word.replace(/[а-яі]/g, (ch) => CYRILLIC_LOOKALIKES[ch] ?? ch) : word,
    );
}

// All patterns below run on normalize()d text: no ą č ę, and й is и, ё is е. \b does not know Cyrillic, so word
// starts are written as (?<!\p{L}).
const MESSENGER =
  /(?<!\p{L})(?:wh?[a@]ts?\s?-?[a@]pp?|wapp|telegr[a@]m|viber|signal(?:e|u|app)?(?!\p{L})|we\s?chat|botim|imo(?!\p{L})|в[ао]т?[сц]\s?-?[ао]п|телег|тг(?!\p{L})|вайбер|вибер|сигнал[еу]?(?!\p{L}))|(?:wa|t)\.me\//u;

/** The messenger MAX, not a person called Max: "on MAX", "в Максе", "MAX or WhatsApp". */
const MAX_MESSENGER =
  /(?<!\p{L})(?:on|in|via|through|using|per|app|messenger|i|в|на|через|мессенджере?)\s+(?:the\s+)?(?:max|макс[е]?)(?!\p{L})|(?<!\p{L})(?:max|макс)\s+(?:messenger|app|мессенджер)/u;

/** "If I don't answer", "can't reach me", "jei neatsiliepsiu", "если не отвечу"; also "not able to talk, send an sms". */
const NO_ANSWER =
  /(?:n'?t|not|never|cannot|unable to|rarely)\s+(?:\p{L}+\s+){0,3}(?:answer|reply|respond|repl|pick|reach|available|get through|get (?:a )?hold)|(?:no|without)\s+(?:answer|reply|response)|(?<!\p{L})neat(?:siliep|sak)|(?<!\p{L})nepakel|не\s+(?:\p{L}+\s+){0,2}(?:отве[чт]|возьм|беру|дозвон|доступ)|недоступ|(?<!\p{L})(?:sms|смс)(?!\p{L})|(?:can'?t|cannot|not able to|unable to)\s+talk/u;

/** Words a real request has: what hurts, what they want from the clinic, when. Compared with the start of a word. */
const TOPIC = new RegExp(
  "(?<!\\p{L})(?:" +
    [
      // English
      "appointment", "book(?:ing|ed)?(?!\\p{L})", "schedul", "reschedul", "visit", "consult", "session", "slot",
      "massage(?!\\s+(?:me|us)(?!\\p{L}))", "massages", "physio", "kines", "therap", "rehab", "osteo", "manual", "chiro",
      "exercis", "treat", "pain", "ache", "aching", "hurt", "sore", "stiff", "injur", "surger", "operat", "fractur",
      "sprain", "diagnos", "doctor", "patient", "clinic", "specialist", "insur", "invoice", "receipt", "voucher",
      "gift", "price", "pricing", "cost", "fee(?:s)?(?!\\p{L})", "parking", "referral", "knee", "shoulder", "neck",
      "spine", "spinal", "hip(?:s)?(?!\\p{L})", "ankle", "elbow", "wrist", "foot", "heel", "(?:my|lower|upper|bad)\\s+back",
      "headache", "disc", "herni", "sciatic", "tendon", "ligament", "menisc", "muscle", "acl(?!\\p{L})", "posture",
      "twist", "broke", "numb", "tingl", "limp", "(?:my|his|her|left|right|the)\\s+(?:arm|leg|hand|finger|toe|thigh|calf|back)(?!\\p{L})",
      "slipped", "stroke", "shin(?:s)?(?!\\p{L})", "splint", "runner", "cancel", "package", "implant", "replacement", "hamstring", "groin", "walk", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday",
      // Lithuanian, without diacritics
      "registr", "uzsiregistr", "uzregistr", "vizit", "konsult", "priem", "priim", "laik[ao]", "laisv", "masaz",
      "kinezi", "fiziot", "terapi", "reabilit", "osteopat", "chiroprakt", "mankst", "pratim", "gyd", "skaud", "skausm",
      "maud", "tirps", "traum", "operac", "luz(?:is|i|o|e|es|iai)(?!\\p{L})", "patemp", "plys", "isvarz", "raisc", "raist",
      "sausgysl", "raumen", "sulauz", "susilauz", "blauzd", "slaun", "maus(?:t|ti|cia)(?!\\p{L})", "endoprotez", "atsauk", "paket", "nikstel", "insult", "skolioz", "rank(?:a|os|oje|as|u)(?!\\p{L})", "koj(?:a|os|oje|as|u)(?!\\p{L})", "pirst",
      "nugar", "kakl", "pet(?:ys|i|ies|yje)(?!\\p{L})", "peci", "kel(?:is|io|i|iai|iu)(?!\\p{L})",
      "ciurn", "ped(?:a|os|u|oje)(?!\\p{L})", "kuln", "klub", "alkun", "ries[oau]", "stubur", "galv", "kain", "kiek\\s+kain",
      "abonement", "kupon", "saskait", "draudim", "siuntim", "klinik", "specialist", "kineziterapeut", "parkav",
      "pirmadien", "antradien", "treciadien", "ketvirtadien", "penktadien", "sestadien", "savaitgal",
      // Russian: й is и after normalize
      "запис", "прием", "приему", "визит", "консульт", "сеанс", "массаж", "кинези", "физио", "терап", "реабил", "остеопат",
      "мануал", "хиропракт", "упражн", "лфк", "леч", "вылеч", "бол(?:ит|ят|ь|и|ью|ел|еть|ями|езн)", "травм", "операц", "перелом",
      "растяж", "разрыв", "грыж", "связк", "сухожил", "мышц", "протруз", "эндопротез", "отмен", "пакет", "бедр", "голен(?:ь|и)(?!\\p{L})", "онем", "немеет", "немеют", "инсульт", "сколиоз", "сломал", "вывих", "ушиб", "ног[аиеу](?!\\p{L})", "рук[аиеу](?!\\p{L})", "пал(?:ец|ьц)",
      "спин", "поясниц", "ше[яюеи](?!\\p{L})", "плеч", "колен",
      "голеностоп", "стоп[аыеу]", "пятк", "тазобедр", "локо?т", "запяст", "позвон(?!и(?!\\p{L})|ит|ю)", "голов", "врач", "специалист",
      "клиник", "цен[аыуе](?!\\p{L})", "стоим", "стоит", "сколько", "прайс", "абонемент", "страхов", "счет", "направлен",
      "купон", "сертификат", "парков", "понедельник", "вторник", "сред[уаы](?!\\p{L})", "четверг", "пятниц", "суббот",
      // Polish, without diacritics: many patients in Vilnius write it
      "bol(?:i|a|u|e)(?!\\p{L})", "kregosl", "plec(?:y|ow)", "kolan", "bark(?:u|iem)?(?!\\p{L})", "szyj", "wizyt", "zapisa", "termin",
      "rehabilit", "zabieg", "operacj", "ile kosztuj", "cen[ay](?!\\p{L})", "ce?nnik", "uraz", "zlaman", "skrec",
      // Our specialists by name
      "piotr", "петр(?:у|а|ом)?(?!\\p{L})", "пиотр", "kotryn", "котрин", "mangird", "мангирд", "erik(?:as|a|o|ui)(?!\\p{L})", "эрик",
    ].join("|") +
    ")",
  "u",
);

/** The «Pageidaujamas laikas» field answers a question of the form; a day or an hour there is a real request. */
const TIME =
  /\d{1,2}[:.]\d{2}|(?<!\d)\d{1,2}\s*(?:val|h(?!\p{L})|am|pm|час)|(?<!\p{L})(?:po|nuo|iki|after|before|from|после|до|с)\s+\d{1,2}(?!\d)|(?<!\p{L})(?:ryt|vakar|diena|dienomis|piet|bet kad|bet kur|darbo dien|savait|siand|poryt|morning|evening|afternoon|noon|any|week|today|tomorrow|mon|tue|wed|thu|fri|sat|утр|вечер|днем|обед|люб|завтра|сегодня|недел|будн|выходн)/u;

const ADVERT =
  /(?<!\p{L})(?:seo(?!\p{L})|backlink|guest post|link building|web\s?design|(?:rank|promote|grow|redesign)\p{L}*\s+(?:your|the)\s+(?:web\s?site|site|business|page)|(?:first|1st)\s+page\s+(?:of|on)\s+google|crypto|bitcoin|casino|forex|bet(?:ting)\s|lead generation|business loan|продвиж|раскрут|казино|крипто|кредит(?:ы|ов)(?!\p{L}))/u;

const LINK = /https?:\/\/|(?<!\p{L})www\.|(?<!\p{L})[a-z0-9-]+\.(?:com|net|org|info|biz|xyz|top|online|site|shop|ru|me|ly)\/\S/u;

/** A Lithuanian mobile or landline in any usual spelling. */
export function isLithuanianPhone(phone: string): boolean {
  return /^(?:(?:00)?370|8|0)?[3-6]\d{7}$/.test(phone.replace(/\D/g, ""));
}

/** A question that is not just "can you write to me?": at least three words besides the contact ones. */
function asksSomething(text: string): boolean {
  return (text.match(/[^.!?\n]*\?/g) ?? []).some((q) => {
    if (MESSENGER.test(q) || MAX_MESSENGER.test(q) || NO_ANSWER.test(q)) return false;
    if (/(?<!\p{L})(?:call|text|contact|write|message|how are you|are you (?:there|here|ok)|paskambin|parasy|susisiek|позвон|напис|напиш|связа)/u.test(q)) return false;
    return (q.match(/\p{L}{2,}/gu) ?? []).length >= 3;
  });
}

/** null: straight to the inbox. Otherwise why the request is held for a person to look at. */
export function holdReason(input: TriageInput): Exclude<HoldReason, "repeat" | "limit"> | null {
  const text = normalize(input.message);
  if (ADVERT.test(text)) return "advert";

  const time = normalize(input.time);
  const aboutTheClinic = TOPIC.test(text) || asksSomething(text) || TOPIC.test(time) || TIME.test(time);
  if (aboutTheClinic) return null;

  const everything = `${text}\n${time}\n${normalize(input.name)}`;
  if (MESSENGER.test(everything) || MAX_MESSENGER.test(everything)) return "contact-only";
  // "If I don't pick up, text me" from a Lithuanian number is how patients write; from elsewhere, with nothing about
  // the visit, it is the same letter without the messenger's name.
  if (NO_ANSWER.test(everything) && !isLithuanianPhone(input.phone)) return "contact-only";
  if (LINK.test(everything)) return "link";
  return null;
}
