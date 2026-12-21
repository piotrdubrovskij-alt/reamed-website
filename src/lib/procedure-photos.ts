// Photos of procedures for condition and service pages (Piotr 12.12.2026): they replace the blurred
// clinic.jpg (1024×354, the team's faces stretched into a circle and an arch). The same pictures
// were made for the Google Business Profile (ReaMed_Paslaugu_nuotraukos_FINAL.zip). Files are
// 1200×1200 in public/photos/procedures; next/image serves them as AVIF/WebP at the needed width.
// Each page gets two different pictures: the arch under the left heading and the round one
// beside "Kaip vertiname" / "Kaip vyksta vizitas".

import { SECTIONS, type SectionSlug } from "@/content/sections";
import type { ServicePage } from "@/content/services/types";

type ServiceSlug = ServicePage["slug"];

export type ProcedurePhoto = { src: string; alt: string; altEn: string };

const dir = "/photos/procedures";

export const PROCEDURE_PHOTOS = {
  assessment: {
    src: `${dir}/ivertinimas-judesio-matavimas.jpg`,
    alt: "Kineziterapeutas goniometru matuoja alkūnės judesio amplitudę",
    altEn: "A physiotherapist measures elbow range of motion with a goniometer",
  },
  manual: {
    src: `${dir}/manualine-terapija-petys.jpg`,
    alt: "Manualinė terapija: specialistas mobilizuoja gulinčio paciento petį",
    altEn: "Manual therapy: the specialist mobilises a lying patient's shoulder",
  },
  kneeExercise: {
    src: `${dir}/pratimai-kelias.jpg`,
    alt: "Pacientas atlieka žingsnio ant pakylos pratimą, kineziterapeutas kontroliuoja kelio padėtį",
    altEn: "A patient does a step-up exercise while the physiotherapist guides the knee",
  },
  sling: {
    src: `${dir}/pratimai-pakabos-sistema.jpg`,
    alt: "Pratimai gulint, kojos pakabintos diržuose, šalia kineziterapeutas",
    altEn: "Exercise lying down with the legs supported in slings, a physiotherapist beside",
  },
  neck: {
    src: `${dir}/kaklo-terapija.jpg`,
    alt: "Specialistas rankomis atpalaiduoja gulinčio paciento kaklą",
    altEn: "The specialist gently treats a lying patient's neck by hand",
  },
  electro: {
    src: `${dir}/elektroterapija.jpg`,
    alt: "Elektroterapija: elektrodai ant šlaunies virš kelio, specialistas nustato prietaisą",
    altEn: "Electrotherapy: electrodes on the thigh above the knee, the specialist sets the device",
  },
  massage: {
    src: `${dir}/gydomasis-masazas.jpg`,
    alt: "Gydomasis šlaunies raumenų masažas",
    altEn: "Therapeutic massage of the thigh muscles",
  },
} as const satisfies Record<string, ProcedurePhoto>;

type Key = keyof typeof PROCEDURE_PHOTOS;
type Pair = { arch: Key; round: Key };

const SECTION_PHOTOS: Record<SectionSlug, Pair> = {
  "atsistatymas-po-operaciju": { arch: "kneeExercise", round: "assessment" },
  "nugaros-skausmas": { arch: "sling", round: "assessment" },
  "kaklo-skausmas": { arch: "neck", round: "assessment" },
  "peties-problemos": { arch: "manual", round: "assessment" },
  "alkunes-ir-rieso-skausmas": { arch: "assessment", round: "manual" },
  "kelio-skausmas": { arch: "kneeExercise", round: "assessment" },
  "klubo-ir-kirksnies-skausmas": { arch: "sling", round: "assessment" },
  "ciurnos-ir-pedos-skausmas": { arch: "kneeExercise", round: "assessment" },
  "sporto-traumos": { arch: "kneeExercise", round: "assessment" },
  "plintantis-skausmas": { arch: "neck", round: "assessment" },
  tendinopatijos: { arch: "kneeExercise", round: "assessment" },
};

const SERVICE_PHOTOS: Record<ServiceSlug, Pair> = {
  kineziterapija: { arch: "kneeExercise", round: "assessment" },
  "manualine-terapija": { arch: "manual", round: "assessment" },
  osteopatija: { arch: "neck", round: "assessment" },
  "gydomasis-masazas": { arch: "massage", round: "assessment" },
  "sporto-reabilitacija": { arch: "kneeExercise", round: "assessment" },
  "pooperacine-reabilitacija": { arch: "sling", round: "assessment" },
  fizioterapija: { arch: "electro", round: "assessment" },
};

function resolve(pair: Pair): { arch: ProcedurePhoto; round: ProcedurePhoto } {
  return { arch: PROCEDURE_PHOTOS[pair.arch], round: PROCEDURE_PHOTOS[pair.round] };
}

export const sectionPhotos = (section: SectionSlug) => resolve(SECTION_PHOTOS[section]);

/** Pictures of one problem page. A page of «Po operacijų» that also stands in a body zone (the elbow, the
 *  shoulder, the back) takes that zone's pair: a knee exercise does not illustrate an elbow (December 2026). */
export function pagePhotos(section: SectionSlug, slug: string) {
  const zone =
    section === "atsistatymas-po-operaciju" && slug !== section
      ? SECTIONS.find((s) => s.slug !== section && s.topics.some((topic) => topic.page === slug))
      : undefined;
  return sectionPhotos((zone?.slug as SectionSlug | undefined) ?? section);
}
export const servicePhotos = (service: ServiceSlug) => resolve(SERVICE_PHOTOS[service]);
