import "server-only";
import { getConditionPage } from "./conditions";
import { getSection } from "./sections";
import { TOPIC_NAMES_EN } from "./topic-names-en";

// «Po operacijų ir lūžių» by body area: operations and fractures only (Piotr 24.12.2026). Pain, injuries and
// other conditions stand in their own sections (sections.ts), not here a second time.
// Each topic links to its Lithuanian page, where booking is available.
const section = getSection("atsistatymas-po-operaciju");

function article(slug: string, title?: string) {
  const page = getConditionPage(slug);
  const en = TOPIC_NAMES_EN[slug];
  if (!page || !en) throw new Error(`Unknown picker page or no English name: ${slug}`);
  return {
    slug,
    title: { lt: title ?? page.navTitle, en },
    operation: page.section === section.slug,
  };
}

export type PickerTopic = ReturnType<typeof article>;
type OperationArea = { label: { lt: string; en: string }; topics: PickerTopic[] };

const operationAreas: OperationArea[] = [
  {
    label: { lt: "Kelias", en: "Knee" },
    topics: [
      article("reabilitacija-po-menisko-operacijos"),
      article("reabilitacija-po-kryzminio-raiscio-operacijos", "Priekinio kryžminio raiščio operacija"),
      article("reabilitacija-po-uzpakalinio-kryzminio-raiscio-operacijos"),
      article("reabilitacija-po-kelio-artroskopijos", "Kelio artroskopija, kremzlės operacija"),
      article("reabilitacija-po-girneles-stabilizacijos"),
      article("reabilitacija-po-kelio-luzio-operacijos", "Po kelio lūžio operacijos"),
      article("kelio-luziai", "Girnelės ar blauzdikaulio plokštumos lūžis"),
      article("reabilitacija-po-kelio-sanario-endoprotezavimo"),
    ],
  },
  {
    label: { lt: "Petys ir žastas", en: "Shoulder and upper arm" },
    topics: [
      article("reabilitacija-po-peties-artroskopijos", "Peties artroskopija ar rotatorių manžetės susiuvimas"),
      article("reabilitacija-po-peties-stabilizacijos", "Peties stabilizacija (Bankart, Latarjet)"),
      article("reabilitacija-po-zastikaulio-luzio", "Žastikaulio lūžis"),
      article("raktikaulio-luzis"),
      article("reabilitacija-po-peties-sanario-endoprotezavimo"),
      article("reabilitacija-po-ac-sanario-operacijos"),
    ],
  },
  {
    label: { lt: "Alkūnė, riešas ir plaštaka", en: "Elbow, wrist and hand" },
    topics: [
      article("reabilitacija-po-rieso-ir-rankos-luzio", "Riešo ar plaštakos lūžis"),
      article("reabilitacija-po-alkunkaulio-ataugos-luzio-operacijos"),
      article("dilbio-kaulu-luzis"),
      article("reabilitacija-po-rieso-kanalo-operacijos"),
      article("alkunes-luzis-su-itvaru"),
    ],
  },
  {
    label: { lt: "Klubas ir šlaunis", en: "Hip and thigh" },
    topics: [
      article("reabilitacija-po-klubo-artroskopijos", "Klubo artroskopija"),
      article("skausmas-ir-sustingimas-po-klubo-endoprotezavimo", "Skausmas ar sustingimas po klubo sąnario keitimo"),
      article("reabilitacija-po-slaunikaulio-luzio-fiksacijos"),
      article("reabilitacija-po-dubens-luzio-fiksacijos"),
      article("reabilitacija-po-uzpakaliniu-slaunies-sausgysliu-refiksacijos"),
    ],
  },
  {
    label: { lt: "Blauzda, čiurna ir pėda", en: "Lower leg, ankle and foot" },
    topics: [
      article("reabilitacija-po-ciurnos-luzio-ar-operacijos", "Čiurnos lūžis ar raiščių operacija"),
      article("reabilitacija-po-achilo-sausgysles-plysimo", "Achilo sausgyslės plyšimas"),
      article("reabilitacija-po-blauzdos-kaulu-luzio-fiksacijos"),
      article("pedos-ir-kulnakaulio-luziai"),
      article("reabilitacija-po-pedos-kauliuko-operacijos"),
      article("stresiniai-pedos-luziai"),
      article("stresiniai-luziai", "Stresinis blauzdos lūžis"),
    ],
  },
  {
    label: { lt: "Nugara", en: "Back" },
    topics: [
      article("reabilitacija-po-disko-isvarzos-operacijos", "Disko išvaržos operacija"),
      article("reabilitacija-po-stuburo-stabilizacijos", "Stuburo stabilizacija"),
      article("reabilitacija-po-stuburo-kanalo-dekompresijos"),
      article("slankstelio-luzis"),
    ],
  },
  {
    label: { lt: "Kaklas", en: "Neck" },
    topics: [
      article("reabilitacija-po-kaklines-stuburo-dalies-operacijos"),
      article("kaklo-slankstelio-luzis"),
    ],
  },
];

const general = [
  article("ankstyva-reabilitacija-po-operacijos", "Su gipsu ar įtvaru"),
  article("osteoporoze-ir-kaulu-luziai"),
];
export const recoveryPicker = { areas: operationAreas, general };
const pickerPages = [
  ...operationAreas.flatMap((area) => area.topics),
  ...general,
];
export const pickerLinks = new Set(pickerPages.map((t) => `/ka-gydome/${t.slug}`));

// Each topic from the recovery section appears exactly once.
for (const { page } of section.topics) {
  if (pickerPages.filter((t) => t.slug === page && t.operation).length !== 1)
    throw new Error(`Missing or duplicated recovery topic: ${page}`);
}
for (const { label, topics } of operationAreas) {
  const keys = topics.map((t) => t.slug);
  if (new Set(keys).size !== topics.length || new Set(topics.map((t) => t.title.lt)).size !== topics.length)
    throw new Error(`Duplicate topic in ${label.lt}`);
}
