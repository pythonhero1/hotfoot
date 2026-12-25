"use client";
import { useSyncExternalStore } from "react";
import { usual, dishOf, placeOf, riders } from "@/data/places";
import { delivery, lineId, quote, type Basket, type Line, type Quote } from "./rules";
import { nearest, type Point } from "./town";
export type Address = { id: string; label: string; text: string; note: string; at: Point };
export type Card = { id: string; name: string; last: string; until: string; brand: string };
export type Order = { id: number; place: string; lines: Line[]; quote: Quote; way: "delivery" | "pickup"; to: Address; pay: string; placedAt: number; prep: number; ride: number; rider: string; cancelled?: boolean; stars?: { place: number; rider: number; text: string }; chat?: { me: boolean; text: string }[] };
export type State = { user: { name: string; email: string; phone: string } | null; addresses: Address[]; address: string; cards: Card[]; pay: string; favs: string[]; basket: Basket; orders: Order[]; front: number };
const day = 864e5, empty: Basket = { place: null, lines: [], way: "delivery", tip: 300, code: null };
const home: Address = { id: "home", label: "Home", text: "14 Quay Street", note: "Green door, second floor", at: [176, 915] };
const work: Address = { id: "work", label: "Work", text: "", note: "Front desk", at: [700, 262] };
home.text = named(home.at); work.text = named(work.at);
export function named(at: Point) { const n = nearest(at); return `${n.number} ${n.street}`; }
const past = (id: number, place: string, ago: number, now: number, rows: [string, number][], stars?: Order["stars"]): Order => {
  const lines = rows.map(([dish, count]) => { const l = { dish, pick: usual(dishOf(place, dish)!.style), extras: [] }; return { ...l, id: lineId(l), count }; }), trip = delivery(placeOf(place)!, home.at);
  return { id, place, lines, quote: quote({ ...empty, place, lines }, trip.fee), way: "delivery", to: home, pay: "Card ending 4242", placedAt: now - ago * day, prep: placeOf(place)!.prep, ride: trip.ride, rider: riders[id % 3].id, stars };
};
const fresh = (now: number): State => ({
  user: { name: "Ama Reed", email: "ama@example.com", phone: "+1 555 0142" }, addresses: [home, work], address: "home", cards: [{ id: "c1", name: "Ama Reed", last: "4242", until: "09/29", brand: "Visa" }], pay: "c1", favs: ["nine-bowls", "corner-taco"], basket: empty, front: 0,
  orders: [past(1043, "corner-taco", 3, now, [["taco-trio", 1], ["fruit-cooler", 2]]), past(1031, "slow-ember", 9, now, [["pepperoni", 1], ["caesar", 1]], { place: 5, rider: 5, text: "" }), past(1018, "green-room", 16, now, [["salmon-bowl", 2]], { place: 5, rider: 4, text: "" })],
});
const KEY = "hotfoot-1", server = fresh(Date.UTC(2026, 0, 1)); let state = server, loaded = false; const heard = new Set<() => void>();
function load() { loaded = true; const first = fresh(Date.now()); try { const s = JSON.parse(localStorage.getItem(KEY) ?? "null"); state = s ? { ...first, ...s } : first; } catch { state = first; } }
export const get = () => { if (!loaded && typeof window !== "undefined") load(); return state; };
export function set(change: Partial<State> | ((s: State) => Partial<State>)) { const s = get(); state = { ...s, ...(typeof change === "function" ? change(s) : change) }; try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} heard.forEach((f) => f()); }
const listen = (f: () => void) => { heard.add(f); const other = (e: StorageEvent) => { if (e.key === KEY) { load(); f(); } }; addEventListener("storage", other); return () => { heard.delete(f); removeEventListener("storage", other); }; };
export const newId = (kind: string) => kind + Date.now().toString(36);
export const useStore = () => useSyncExternalStore(listen, get, () => server);
/** False while the page still shows what the server sent. */
export const useReady = () => useSyncExternalStore(() => () => {}, () => true, () => false);
export const homeOf = (s: State) => s.addresses.find((a) => a.id === s.address) ?? s.addresses[0] ?? home;
export const payName = (s: State) => { const c = s.cards.find((x) => x.id === s.pay); return c ? `Card ending ${c.last}` : "Cash on delivery"; };

export function addLine(place: string, line: Omit<Line, "id">, replaces?: string) { set((s) => { const b = s.basket, id = lineId(line), kept = (b.place === place ? b.lines : []).filter((l) => l.id !== replaces), same = kept.find((l) => l.id === id); return { basket: { ...b, place, code: b.place === place ? b.code : null, lines: same ? kept.map((l) => (l === same ? { ...l, count: l.count + line.count } : l)) : [...kept, { ...line, id }] } }; }); }
export function setCount(id: string, n: number) { set((s) => { const lines = s.basket.lines.map((l) => (l.id === id ? { ...l, count: n } : l)).filter((l) => l.count > 0); return { basket: lines.length ? { ...s.basket, lines } : empty }; }); }
export const change = (b: Partial<Basket>) => set((s) => ({ basket: { ...s.basket, ...b } }));
export const clear = () => set({ basket: empty });
export const toggleFav = (slug: string) => set((s) => ({ favs: s.favs.includes(slug) ? s.favs.filter((f) => f !== slug) : [slug, ...s.favs] }));
export function send(): number { const s = get(), b = s.basket, place = placeOf(b.place!)!, to = homeOf(s), trip = delivery(place, to.at), id = Math.max(1000, ...s.orders.map((o) => o.id)) + 1; set({ orders: [{ id, place: place.slug, lines: b.lines, quote: quote(b, trip.fee), way: b.way, to, pay: payName(s), placedAt: Date.now(), prep: place.prep, ride: trip.ride, rider: riders[id % 3].id }, ...s.orders], basket: empty }); return id; }
export const editOrder = (id: number, o: Partial<Order> | ((o: Order) => Partial<Order>)) => set((s) => ({ orders: s.orders.map((x) => (x.id === id ? { ...x, ...(typeof o === "function" ? o(x) : o) } : x)) }));
export const again = (o: Order) => set({ basket: { ...empty, place: o.place, lines: o.lines } });
