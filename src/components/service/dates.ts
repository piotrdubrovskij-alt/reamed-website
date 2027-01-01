import { CLINIC_TZ } from "@/lib/booking/format";

// Dates of the unified service pages: Lithuanian, like the pages, and always the clinic's time zone.
const format = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("lt-LT", { timeZone: CLINIC_TZ, ...options });

/** «sausio 7 d.» */
export const dayMonth = format({ month: "long", day: "numeric" });
/** «ketvirtadienis» */
export const weekday = format({ weekday: "long" });
