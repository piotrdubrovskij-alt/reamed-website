import "server-only";
import { getConditionPage } from "./conditions";
import { getSection } from "./sections";

// Each topic links to its Lithuanian page, where booking is available.
const section = getSection("atsistatymas-po-operaciju");

function article(slug: string, en: string, title?: string) {
  const page = getConditionPage(slug);
  if (!page) throw new Error(`Unknown picker page: ${slug}`);
  return {
    slug,
    title: { lt: title ?? page.navTitle, en },
    operation: page.section === section.slug,
  };
}

export type PickerTopic = ReturnType<typeof article>;
type OperationArea = { label: { lt: string; en: string }; topics: PickerTopic[] };

const hamstrings = article("slaunies-dvigalvio-raumens-patempimas", "Hamstring injury", "Užpakalinės šlaunies raumenų trauma");
const numbness = article("tirpsta-ranka", "Numb hand or fingers");

const operationAreas: OperationArea[] = [
  {
    label: { lt: "Kelias", en: "Knee" },
    topics: [
      article("reabilitacija-po-menisko-operacijos", "Meniscus repair or partial removal"),
      article("reabilitacija-po-kryzminio-raiscio-operacijos", "Anterior cruciate ligament (ACL) surgery", "Priekinio kryžminio raiščio operacija"),
      article("reabilitacija-po-uzpakalinio-kryzminio-raiscio-operacijos", "Posterior cruciate ligament (PCL) surgery"),
      article("reabilitacija-po-kelio-artroskopijos", "Knee arthroscopy or cartilage surgery", "Kelio artroskopija, kremzlės operacija"),
      article("reabilitacija-po-girneles-stabilizacijos", "Kneecap stabilisation"),
      article("reabilitacija-po-kelio-luzio-operacijos", "Knee fracture surgery", "Po kelio lūžio operacijos"),
      article("kelio-luziai", "Kneecap or tibial plateau fracture", "Girnelės ar blauzdikaulio plokštumos lūžis"),
      article("reabilitacija-po-kelio-sanario-endoprotezavimo", "Knee replacement"),
      article("kelio-skausmas", "Knee pain", "Kelio skausmas"),
      article("priekinio-kryzminio-raiscio-plysimas", "Anterior cruciate ligament tear", "Priekinio kryžminio raiščio plyšimas"),
      article("uzpakalinio-kryzminio-raiscio-plysimas", "Posterior cruciate ligament tear", "Užpakalinio kryžminio raiščio plyšimas"),
      article("vidinio-soninio-raiscio-pazeidimas", "Medial collateral ligament injury"),
      article("menisko-plysimas", "Meniscus tear"),
      article("pakinklio-beikerio-cista", "Baker’s cyst"),
      hamstrings,
      article("ribotas-kelio-judrumas", "Limited knee movement"),
      article("patelofemoralinis-skausmas", "Runner’s knee", "Bėgiko kelis"),
      article("sokejo-kelis", "Jumper’s knee"),
      article("iliotibialinio-trakto-sindromas", "Iliotibial band syndrome"),
      article("kelio-artroze", "Knee osteoarthritis"),
    ],
  },
  {
    label: { lt: "Petys ir žastas", en: "Shoulder and upper arm" },
    topics: [
      article("reabilitacija-po-peties-artroskopijos", "Shoulder arthroscopy or rotator cuff repair", "Peties artroskopija ar rotatorių manžetės susiuvimas"),
      article("reabilitacija-po-peties-stabilizacijos", "Shoulder stabilisation (Bankart, Latarjet)", "Peties stabilizacija (Bankart, Latarjet)"),
      article("reabilitacija-po-zastikaulio-luzio", "Upper arm fracture", "Žastikaulio lūžis"),
      article("raktikaulio-luzis", "Collarbone fracture"),
      article("reabilitacija-po-peties-sanario-endoprotezavimo", "Shoulder replacement"),
      article("reabilitacija-po-ac-sanario-operacijos", "AC joint surgery"),
      article("rotatoriu-manzetes-pazeidimas", "Rotator cuff tear", "Rotatorių manžetės plyšimas"),
      article("peties-nestabilumas-ir-isnirimai", "Shoulder instability or dislocation"),
      article("ac-sanario-trauma", "AC joint injury"),
      article("peties-problemos", "Shoulder pain", "Peties skausmas"),
      article("sustinges-petys", "Frozen shoulder"),
      article("subakromialinis-skausmo-sindromas", "Subacromial pain", "Subakromialinis skausmas"),
      article("dvigalvio-raumens-sausgysles-uzdegimas", "Biceps tendinitis", "Bicepso sausgyslės uždegimas"),
      article("kalcifikuojantis-tendinitas", "Calcific tendinitis"),
      article("peties-sanario-artroze", "Shoulder osteoarthritis"),
    ],
  },
  {
    label: { lt: "Alkūnė, riešas ir plaštaka", en: "Elbow, wrist and hand" },
    topics: [
      article("reabilitacija-po-rieso-ir-rankos-luzio", "Wrist or hand fracture", "Riešo ar plaštakos lūžis"),
      article("reabilitacija-po-alkunkaulio-ataugos-luzio-operacijos", "Elbow fracture surgery (olecranon)"),
      article("dilbio-kaulu-luzis", "Forearm fracture"),
      article("reabilitacija-po-rieso-kanalo-operacijos", "Carpal tunnel release"),
      article("alkunes-sustingimas-po-traumos", "Stiff elbow after injury", "Sustingusi alkūnė po traumos"),
      article("alkunes-luzis-su-itvaru", "Elbow fracture in a brace"),
      article("alkunes-ir-rieso-skausmas", "Elbow or wrist pain", "Alkūnės ar riešo skausmas"),
      article("teniso-alkune", "Tennis elbow"),
      article("golfo-alkune", "Golfer’s elbow"),
      article("rieso-skausmas-ir-patempimai", "Wrist pain or sprain"),
      article("de-quervain-sindromas", "De Quervain syndrome"),
      article("rieso-kanalo-sindromas", "Carpal tunnel syndrome"),
      numbness,
    ],
  },
  {
    label: { lt: "Klubas ir šlaunis", en: "Hip and thigh" },
    topics: [
      article("reabilitacija-po-klubo-artroskopijos", "Hip arthroscopy", "Klubo artroskopija"),
      article("skausmas-ir-sustingimas-po-klubo-endoprotezavimo", "Pain or stiffness after hip replacement", "Skausmas ar sustingimas po klubo sąnario keitimo"),
      article("reabilitacija-po-slaunikaulio-luzio-fiksacijos", "Thigh bone fracture fixation"),
      article("reabilitacija-po-dubens-luzio-fiksacijos", "Pelvic fracture fixation"),
      article("reabilitacija-po-uzpakaliniu-slaunies-sausgysliu-refiksacijos", "Hamstring tendon reattachment"),
      article("klubo-fai-ir-sanario-lupos-plysimas", "Hip impingement or labral tear", "Klubo ankštumas ar sąnario lūpos plyšimas"),
      hamstrings,
      article("pritraukiamuju-raumenu-patempimas", "Adductor strain"),
      article("raumens-sumusimas", "Thigh muscle bruise", "Šlaunies raumens sumušimas"),
      article("klubo-ir-kirksnies-skausmas", "Hip or groin pain", "Klubo ar kirkšnies skausmas"),
      article("soninis-klubo-skausmas", "Outer hip pain"),
      article("kirksnies-skausmas-sportininkams", "Groin pain in athletes"),
      article("piriformio-sindromas", "Piriformis syndrome"),
      article("klubo-sanario-artroze", "Hip osteoarthritis"),
    ],
  },
  {
    label: { lt: "Blauzda, čiurna ir pėda", en: "Lower leg, ankle and foot" },
    topics: [
      article("reabilitacija-po-ciurnos-luzio-ar-operacijos", "Ankle fracture or ligament surgery", "Čiurnos lūžis ar raiščių operacija"),
      article("reabilitacija-po-achilo-sausgysles-plysimo", "Achilles tendon rupture", "Achilo sausgyslės plyšimas"),
      article("reabilitacija-po-blauzdos-kaulu-luzio-fiksacijos", "Lower leg fracture fixation"),
      article("pedos-ir-kulnakaulio-luziai", "Foot or heel fracture"),
      article("reabilitacija-po-pedos-kauliuko-operacijos", "Bunion surgery (hallux valgus)"),
      article("stresiniai-pedos-luziai", "Foot stress fractures"),
      article("stresiniai-luziai", "Shin stress fracture", "Stresinis blauzdos lūžis"),
      article("blauzdos-raumens-plysimas", "Calf muscle tear"),
      article("ciurnos-patempimas", "Ankle sprain"),
      article("ciurnos-nestabilumas", "Ankle instability"),
      article("ciurnos-ir-pedos-skausmas", "Ankle, foot or heel pain", "Čiurnos, pėdos ar kulno skausmas"),
      article("achilo-tendinopatija", "Achilles tendinopathy"),
      article("plantarinis-fascitas", "Plantar fasciitis"),
      article("kulno-atauga", "Heel spur"),
      article("blauzdos-skausmas-begikams", "Shin pain in runners"),
      article("ciurnos-sanario-artroze", "Ankle osteoarthritis"),
    ],
  },
  {
    label: { lt: "Nugara", en: "Back" },
    topics: [
      article("reabilitacija-po-disko-isvarzos-operacijos", "Disc herniation surgery", "Disko išvaržos operacija"),
      article("reabilitacija-po-stuburo-stabilizacijos", "Spinal stabilisation", "Stuburo stabilizacija"),
      article("reabilitacija-po-stuburo-kanalo-dekompresijos", "Spinal decompression for stenosis"),
      article("slankstelio-luzis", "Vertebral fracture"),
      article("stuburo-isvarza", "Herniated disc"),
      article("osteochondroze", "Spinal osteochondrosis", "Stuburo osteochondrozė"),
      article("nugaros-skausmas", "Back pain", "Nugaros skausmas"),
      article("umus-nugaros-skausmas", "Acute back pain"),
      article("skausmas-nugaros-apacioje", "Lower back pain"),
      article("nugaros-skausmas-ir-raumenu-itampa", "Back muscle tension", "Nugaros raumenų įtampa"),
      article("nugaros-skausmas-sedint", "Back pain when sitting"),
      article("skausmas-tarp-menciu", "Pain between the shoulder blades"),
      article("isialgija-radikulopatija", "Sciatica and radiculopathy"),
      article("plintantis-skausmas", "Radiating pain and numbness", "Plintantis skausmas ir tirpimas"),
      article("stuburo-kanalo-stenoze", "Spinal canal stenosis"),
      article("spondilolisteze", "Spondylolisthesis"),
      article("kryzkaulio-ir-klubo-sanario-skausmas", "Sacroiliac joint pain"),
      article("laikysenos-problemos", "Posture problems"),
    ],
  },
  {
    label: { lt: "Kaklas", en: "Neck" },
    topics: [
      article("reabilitacija-po-kaklines-stuburo-dalies-operacijos", "Cervical spine surgery"),
      article("kaklo-slankstelio-luzis", "Cervical vertebra fracture"),
      article("kaklo-trauma-po-avarijos", "Neck injury after a car accident"),
      article("kaklo-osteochondroze", "Cervical osteochondrosis"),
      article("kaklo-skausmas", "Neck pain", "Kaklo skausmas"),
      article("cervikalgija", "Neck tension (cervicalgia)", "Kaklo įtampa (cervikalgija)"),
      article("uzstriges-kaklas", "Stiff neck"),
      article("ribotas-kaklo-judrumas", "Limited neck movement"),
      article("kaklo-radikulopatija", "Pain from the neck into the arm", "Skausmas iš kaklo į ranką"),
      numbness,
      article("galvos-skausmas-del-kaklo", "Headache caused by neck pain"),
      article("itampos-galvos-skausmas", "Tension headache"),
    ],
  },
];

const general = [
  article("ankstyva-reabilitacija-po-operacijos", "In a cast or brace", "Su gipsu ar įtvaru"),
  article("osteoporoze-ir-kaulu-luziai", "Osteoporosis and fractures"),
];
export const recoveryPicker = { areas: operationAreas, general };
const pickerPages = [
  ...operationAreas.flatMap((area) => area.topics),
  ...general,
];
export const pickerLinks = new Set(pickerPages.map((t) => `/ka-gydome/${t.slug}`));

// Each topic from the recovery section appears once. Other articles can
// address two areas (e.g. hamstrings), but never repeat within the same list.
for (const { page } of section.topics) {
  if (pickerPages.filter((t) => t.slug === page && t.operation).length !== 1)
    throw new Error(`Missing or duplicated recovery topic: ${page}`);
}
for (const { label, topics } of operationAreas) {
  const keys = topics.map((t) => t.slug);
  if (new Set(keys).size !== topics.length || new Set(topics.map((t) => t.title.lt)).size !== topics.length)
    throw new Error(`Duplicate topic in ${label.lt}`);
}
