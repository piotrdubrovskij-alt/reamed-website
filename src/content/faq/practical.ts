// Practical questions for /kontaktai, /kainos and /rezervacija (Piotr 06.12.2026). Google removed the Q&A block from
// business profiles in November 2025; Maps' "Ask" answers from the site, so these answers live here, in the HTML
// (<details>) and as FAQPage JSON-LD. The insurance and first-visit answers are Piotr's own words (only the dash
// between words became a colon, as in the site's rules); the parking, referral and ligonių kasos answers follow the
// facts already on /kontaktai and /kainos. Treatment starts at the first visit unless the assessment shows medical
// contraindications (Piotr 01.01.2027, instead of «jei lieka laiko» of 26.12.2026). Change the wording only with Piotr.

export type FaqItem = { q: string; a: string };
type Bilingual = { lt: FaqItem; en: FaqItem };

const parking: Bilingual = {
  lt: {
    q: "Kur galima pasistatyti automobilį atvykus į ReaMed kliniką Olimpiečių g.?",
    a: "Prie pačios klinikos vietų nėra. Patogiausia statyti mokamoje aikštelėje prie Energetikos ir technikos muziejaus (Rinktinės g. 2): iki klinikos apie 2 min. pėsčiomis. Taip pat galima rinktis UNIPARK aikštelę Olimpiečių g. 3 (apie 4 min.) arba požeminę UNIPARK Business Stadium aikštelę Rinktinės g. 3 (apie 6 min.). Klinikos įėjimas Olimpiečių g. 1A, pro duris Nr. 7, pirmame aukšte, be laiptų.",
  },
  en: {
    q: "Where can I park when coming to the ReaMed clinic on Olimpiečių g.?",
    a: "There is no parking at the clinic itself. The most convenient is the paid car park by the Energy and Technology Museum (Rinktinės g. 2), about a 2-minute walk. You can also use UNIPARK at Olimpiečių g. 3 (about 4 min) or the underground UNIPARK Business Stadium at Rinktinės g. 3 (about 6 min). The clinic entrance is at Olimpiečių g. 1A, door No. 7, on the ground floor with no steps.",
  },
};

const referral: Bilingual = {
  lt: {
    q: "Ar reikalingas gydytojo siuntimas kineziterapeuto ar osteopato konsultacijai?",
    a: "Ne. ReaMed yra privati klinika, todėl siuntimo nereikia, o eilių nėra. Pirmojo vizito metu specialistas išsamiai išklauso, apžiūri ir įvertina judesius, paaiškina, kas vyksta, ir sudaro gydymo planą. Jei ištyrimo metu nenustato medicininių kontraindikacijų, gydymą pradeda tą pačią dieną. Jei turite tyrimų atsakymų ar gydytojų išvadų, pasiimkite juos.",
  },
  en: {
    q: "Do I need a doctor's referral to see a physiotherapist or osteopath?",
    a: "No. ReaMed is a private clinic, so no referral is needed and there are no queues. At the first visit the specialist listens carefully, examines you and assesses your movement, explains what is going on and draws up a treatment plan. If the assessment shows no medical contraindications, treatment starts the same day. If you have test results or doctors' reports, bring them.",
  },
};

const stateFund: Bilingual = {
  lt: {
    q: "Ar dirbate su ligonių kasomis?",
    a: "Ne. ReaMed yra privati klinika: visos paslaugos mokamos, su ligonių kasomis nedirbame, todėl gydytojo siuntimo nereikia.",
  },
  en: {
    q: "Do you work with the state health insurance fund?",
    a: "No. ReaMed is a private clinic: all services are paid and we do not work with the state health insurance fund, so no doctor's referral is needed.",
  },
};

const insurance: Bilingual = {
  lt: {
    q: "Ar išrašote sąskaitas faktūras privačiam sveikatos draudimui?",
    a: "Atsiskaitant klinikoje išrašome oficialią sąskaitą faktūrą ir kineziterapeuto išrašą, tinkamą pateikti privačioms sveikatos draudimo bendrovėms („Lietuvos draudimas“, „Compensa“, „ERGO“, „Gjensidige“, „BTA“, „If“ ir kt.) išlaidų kompensavimui pagal Jūsų draudimo sutarties sąlygas. Tiesioginio atsiskaitymo draudimo kortele vietoje netaikome: su draudiku atsiskaito pats pacientas.",
  },
  en: {
    q: "Do you issue invoices for private health insurance?",
    a: "When you pay at the clinic we issue an official invoice and a physiotherapist’s statement that you can submit to private health insurers (Lietuvos draudimas, Compensa, ERGO, Gjensidige, BTA, If and others) for reimbursement under the terms of your insurance policy. We do not accept direct payment with an insurance card on site: the patient settles with the insurer.",
  },
};

const firstVisit: Bilingual = {
  lt: {
    q: "Kuo skiriasi pirmasis vizitas nuo pakartotinės procedūros ir ką turėti su savimi?",
    a: "Pirmojo vizito metu atliekame ne tik pokalbį ir išsamų funkcinį judamojo aparato, laikysenos bei raumenų balanso ištyrimą, bet ir sudarome individualų gydymo planą. Jei ištyrimo metu nenustatome medicininių kontraindikacijų, per tą patį vizitą atliekame ir pirmąją tikslinę procedūrą skausmui sumažinti. Pakartotinių vizitų metu visas laikas skiriamas kryptingam gydymui (kineziterapijai, manualinei terapijai, Redcord ar fizioterapijai). Atvykstant rekomenduojame turėti patogią, judesių nevaržančią sportinę aprangą ir, jei turite, ankstesnių tyrimų (MRT, rentgeno ar gydytojo išrašų) atsakymus.",
  },
  en: {
    q: "How is the first visit different from a follow-up, and what should I bring?",
    a: "At the first visit we not only talk and carry out a thorough functional assessment of your musculoskeletal system, posture and muscle balance, but also draw up an individual treatment plan. If the assessment shows no medical contraindications, we also do the first targeted procedure to reduce pain during the same visit. At follow-up visits all the time goes to focused treatment (physiotherapy, manual therapy, Redcord or electrotherapy). Please wear comfortable sportswear you can move in freely and, if you have them, bring earlier test results (MRI, X-ray or doctors' reports).",
  },
};

export const FAQ = {
  kontaktai: [parking, referral],
  kainos: [insurance, stateFund, firstVisit],
  rezervacija: [firstVisit],
} as const;

export const faqTitle = { lt: "Dažniausi klausimai", en: "Frequently asked questions" } as const;

/** FAQPage JSON-LD in Lithuanian, the language the pages are indexed in (<html lang="lt">). */
export function faqJsonLd(url: string, items: readonly Bilingual[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${url}#duk`,
    inLanguage: "lt",
    mainEntity: items.map(({ lt }) => ({
      "@type": "Question",
      name: lt.q,
      acceptedAnswer: { "@type": "Answer", text: lt.a },
    })),
  };
}
