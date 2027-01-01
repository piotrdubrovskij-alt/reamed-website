import type { SpecialistSlug } from "@/data/reviews";
import type { VisitType } from "./types";

// A page with its own booking rules (a unified service page) has the same form as a page of its own, /rezervacija/paslauga/<slug>:
// for a new tab, for a press before the page's script is ready, for a browser without modal dialogs and without JavaScript.
// The address repeats only what was pressed on the service page: the specialist, first or follow-up, the free time.
// Nothing the person typed goes into it, and a value that is not one of the page's own is ignored.

const WORDS: Record<VisitType, string> = { first_visit: "pirmasis", returning: "pakartotinis" };

export type Pressed = { specialist?: SpecialistSlug; visitType?: VisitType; start?: number };

export function formAddress(form: string, { specialist, visitType, start }: Pressed, tags: string) {
  const query = [
    specialist && `specialistas=${specialist}`,
    visitType && `vizitas=${WORDS[visitType]}`,
    specialist && visitType && start && `laikas=${start}`,
    tags,
  ].filter(Boolean).join("&");
  return query ? `${form}?${query}` : form;
}

export function pressedIn(params: Pick<URLSearchParams, "get">, team: SpecialistSlug[]): Pressed {
  const specialist = team.find((slug) => slug === params.get("specialistas"));
  const visitType = (Object.keys(WORDS) as VisitType[]).find((type) => WORDS[type] === params.get("vizitas"));
  const time = params.get("laikas") ?? "";
  return {
    ...(specialist && { specialist }),
    ...(visitType && { visitType }),
    ...(specialist && visitType && /^\d{13}$/.test(time) && { start: Number(time) }),
  };
}
