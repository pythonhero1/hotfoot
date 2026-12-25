import { dealOf, deals, dishOf, fullPrice, places, styles, type Deal, type Dish, type Kind, type Place } from "@/data/places";
import { km, route, type Point } from "./town";
export type Line = { id: string; dish?: string; deal?: string; pick?: string; extras: string[]; note?: string; count: number };
export type Basket = { place: string | null; lines: Line[]; way: "delivery" | "pickup"; tip: number; code: string | null };
export type Quote = { dishes: number; discount: number; fee: number; tax: number; tip: number; total: number };
export const money = (cents: number) => (cents < 0 ? "−" : "") + "$" + (Math.abs(cents) / 100).toFixed(2);
export const short = (cents: number) => (cents % 100 ? money(cents) : "$" + cents / 100);

export const codes: Record<string, { about: string; least?: number; off: (dishes: number, fee: number) => number }> = {
  HOTFOOT10: { about: "10% off your dishes", off: (d) => Math.round(d * 0.1) },
  FIRSTBITE: { about: "$5 off when you spend $25", least: 2500, off: () => 500 },
  FREERIDE: { about: "Free delivery", off: (_, fee) => fee },
};
/** Delivery is free nearby, then 90 cents a kilometre, rounded up to the next 50 cents. */
export function delivery(place: Place, home: Point) { const far = km(route(place.at, home)); return { km: far, fee: far <= place.freeKm ? 0 : Math.max(50, Math.ceil(((far - place.freeKm) * 90) / 50) * 50), ride: Math.max(3, Math.round(far * 4)) }; }
export const minutes = (place: Place, home: Point) => place.prep + delivery(place, home).ride;
export const span = (n: number) => { const lo = Math.max(5, Math.round(n / 5) * 5 - 5); return `${lo}–${lo + 10} min`; };

export function priceOf(dish: Dish, pick?: string, extras: string[] = []) { const s = styles[dish.style]; return dish.price + (s.pick?.choices.find((c) => c.name === pick)?.price ?? 0) + s.extras.filter((e) => extras.includes(e.name)).reduce((n, e) => n + e.price, 0); }
export function each(place: string, l: Line) { if (l.deal) return dealOf(l.deal)?.price ?? 0; const d = dishOf(place, l.dish ?? ""); return d ? priceOf(d, l.pick, l.extras) : 0; }
export const lineName = (place: string, l: Line) => (l.deal ? dealOf(l.deal)?.name : dishOf(place, l.dish ?? "")?.name) ?? "Dish";
export const linePhoto = (l: Line) => (l.deal ? dealOf(l.deal)?.plate : l.dish) ?? "prawn-ramen";
export const lineAbout = (l: Line) => (l.deal ? (dealOf(l.deal)?.items ?? []).map(([s, n]) => `${n} ${dishOf(dealOf(l.deal!)!.place, s)?.name.toLowerCase()}`) : [l.pick, ...l.extras.map((e) => e.toLowerCase())]).filter(Boolean).join(", ");
/** The same dish made the same way belongs on one line. */
export const lineId = (l: Omit<Line, "id" | "count">) => [l.deal ?? l.dish, l.pick, [...l.extras].sort().join("+"), l.note?.trim()].filter(Boolean).join("|");
/** Tax is 5% of the food after any discount on it. */
export function quote(b: Basket, fee: number): Quote {
  const dishes = b.lines.reduce((n, l) => n + each(b.place ?? "", l) * l.count, 0), code = b.code ? codes[b.code] : undefined; fee = b.way === "pickup" ? 0 : fee;
  const discount = code && dishes >= (code.least ?? 0) ? Math.min(dishes + fee, code.off(dishes, fee)) : 0, tip = b.way === "pickup" ? 0 : b.tip;
  const tax = Math.round(Math.max(0, dishes - (b.code === "FREERIDE" ? 0 : discount)) * 0.05); return { dishes, discount, fee, tax, tip, total: dishes - discount + fee + tax + tip };
}
export const count = (b: Basket) => b.lines.reduce((n, l) => n + l.count, 0);

const clock = (h: number) => `${h % 12 || 12}${h < 12 ? "am" : "pm"}`;
export function opening(p: Place, now: Date): { open: boolean; text: string } { if (!p.hours) return { open: true, text: "Open all day" }; const h = now.getHours(), [a, b] = p.hours; return h >= a && h < b ? { open: true, text: `Open until ${clock(b)}` } : { open: false, text: `Opens at ${clock(a)}` }; }
export function running(d: Deal, now: Date) { return (!d.days || d.days.includes(now.getDay())) && (!d.hours || (now.getHours() >= d.hours[0] && now.getHours() < d.hours[1])); }

// An order's journey. One minute on the clock passes every three seconds here, so a visitor can watch the whole trip.
export const MINUTE = 3000, ACCEPT = 3;
export type Stage = "sent" | "cooking" | "riding" | "ready" | "done" | "cancelled";
export type Trip = { placedAt: number; prep: number; ride: number; way: "delivery" | "pickup"; cancelled?: boolean };
export function progress(o: Trip, now: number) {
  const gone = Math.max(0, (now - o.placedAt) / MINUTE), total = o.prep + (o.way === "delivery" ? o.ride : 0), left = Math.max(0, Math.ceil(total - gone));
  const stage: Stage = o.cancelled ? "cancelled" : gone < ACCEPT ? "sent" : gone < o.prep ? "cooking" : o.way === "pickup" ? (gone < o.prep + 20 ? "ready" : "done") : gone < total ? "riding" : "done";
  const part = (a: number, b: number) => Math.min(1, Math.max(0, (gone - a) / (b - a)));
  return { stage, left, gone, steps: o.way === "delivery" ? [part(0, ACCEPT), part(ACCEPT, o.prep), part(o.prep, total), gone >= total ? 1 : 0] : [part(0, ACCEPT), part(ACCEPT, o.prep), gone >= o.prep ? 1 : 0], ride: part(o.prep, total) };
}

export type Filter = { words: string; kind: string | null; free: boolean; quick: boolean; top: boolean; sort: "near" | "rating" | "quick" };
/** Finds places by name, kind or dish, and says which dishes matched. */
export function find(f: Filter, home: Point) {
  const w = f.words.toLowerCase().trim().split(/\s+/).filter(Boolean), has = (s: string) => w.every((x) => s.toLowerCase().includes(x));
  return places.map((place) => { const trip = delivery(place, home), hits = w.length ? place.menu.filter((d) => has(d.name + " " + d.about)) : []; return { place, trip, hits, fits: !w.length || hits.length > 0 || has(place.name + " " + place.kinds.join(" ")) }; })
    .filter((r) => r.fits && (!f.kind || (r.place.kinds as string[]).includes(f.kind)) && (!f.free || !r.trip.fee) && (!f.quick || r.place.prep + r.trip.ride <= 20) && (!f.top || r.place.rating >= 4.7))
    .sort((a, b) => (f.sort === "rating" ? b.place.rating - a.place.rating : f.sort === "quick" ? a.place.prep + a.trip.ride - b.place.prep - b.trip.ride : a.trip.km - b.trip.km));
}
export const servedBy = (k: Kind) => places.filter((p) => p.kinds.includes(k));
export const saving = (d: Deal) => fullPrice(d) - d.price;
export const dealsOf = (place: string) => deals.filter((d) => d.place === place);
export function answer(text: string, left: number) {
  const t = text.toLowerCase();
  if (/where|long|far|time|when/.test(t)) return left > 1 ? `About ${left} minutes away.` : "Just turning into your street.";
  if (/door|leave|outside|step/.test(t)) return "No problem, I’ll leave it by the door and ring once."; if (/thank|cheers|great/.test(t)) return "My pleasure. Enjoy your food!"; if (/hello|hi\b|hey/.test(t)) return "Hello! Your food is safe with me."; return "Got it. See you soon.";
}
