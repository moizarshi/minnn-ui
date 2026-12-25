/** Days are written like "2026-01-14", so a plan reads the same in every time zone. */
export const dayOf = (day: string) => Math.round(Date.parse(`${day}T00:00:00Z`) / 864e5);
export const today = () => { const now = new Date(); return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`; };
/** From a day number, such as "14 Jan". */
export const sayDay = (day: number, month: "short" | "long" = "short") => { const parts = new Intl.DateTimeFormat("en-GB", { day: "numeric", month, timeZone: "UTC" }); return parts.format(day * 864e5); };
export const countDays = (days: number) => `${days} ${days === 1 ? "day" : "days"}`;
/** How far off a day is, such as "In 3 days". */
export const away = (days: number) => (days === 0 ? "Today" : days === 1 ? "Tomorrow" : days === -1 ? "Yesterday" : days > 0 ? `In ${days} days` : `${-days} days ago`);
