"use client";
import { useState } from "react";
import { deals, kinds, placeOf, type Place } from "@/data/places";
import { delivery, find, opening, servedBy, short, span } from "@/lib/rules";
import { homeOf, set, toggleFav, useStore } from "@/lib/store";
import { useMinute } from "@/lib/now";
import { useMove } from "@/lib/move";
import type { Point } from "@/lib/town";
import { Icon } from "@/components/Icon";
import { Turntable } from "@/components/Turntable";
import { BasketBar, Dish, Go, Screen } from "@/components/ui";
import { AddressSheet } from "./Address";

export function Heart({ place, className = "" }: { place: Place; className?: string }) { const on = useStore().favs.includes(place.slug); return <button type="button" aria-pressed={on} aria-label={`${place.name}, favourite`} onClick={() => toggleFav(place.slug)} className={`round text-tomato ${className}`} style={{ color: "var(--color-tomato)" }}><span key={String(on)} className="pop"><Icon name="heart" size={20} fill={on} /></span></button>; }
export function Facts({ place, home }: { place: Place; home: Point }) { const t = delivery(place, home), now = useMinute(), o = opening(place, new Date(now)); return <p className="text-soft">{now && !o.open ? <b className="text-tomato">{o.text}</b> : span(place.prep + t.ride)}, {t.fee ? `${short(t.fee)} delivery` : "free delivery"}</p>; }
export function PlaceCard({ place, home, wide }: { place: Place; home: Point; wide?: boolean }) {
  return <article className={`relative ${wide ? "" : "w-[252px]"}`}><Go href={`/place/${place.slug}`} className="block rounded-[22px]">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={`/food/place-${place.slug}-s.webp`} alt="" width={520} height={330} loading="lazy" className={`w-full rounded-[20px] object-cover ${wide ? "h-[168px]" : "h-[142px]"}`} />
    <span className="mt-2.5 flex items-center justify-between gap-2"><b className="truncate text-[18px]">{place.name}</b><span className="flex items-center gap-1 font-bold"><Icon name="star" size={15} fill className="text-corn" />{place.rating}</span></span><Facts place={place} home={home} /></Go><Heart place={place} className="absolute top-2.5 right-2.5" /></article>;
}
export function Home() {
  const s = useStore(), { go } = useMove(), home = homeOf(s), [ask, setAsk] = useState(false), kind = kinds[s.front], near = find({ words: "", kind: kind.name, free: false, quick: false, top: false, sort: "near" }, home.at), n = servedBy(kind.name).length, last = s.orders.find((o) => !o.cancelled);
  return <Screen nav bottom={<BasketBar />} ground="var(--color-tomato)">
    <section className="dark-focus sticky top-0 overflow-hidden bg-tomato text-white" style={{ height: "calc(492 * var(--u) - var(--lift))" }}>
      <Turntable front={s.front} onFront={(front) => set({ front })} onOpen={(i) => go(`/search?kind=${kinds[i].name}`)} />
      <div className="pointer-events-none relative z-10 px-[22px]" style={{ paddingTop: "calc(12px + var(--top))" }}>
        <div className="flex items-center justify-between"><button type="button" onClick={() => setAsk(true)} className="pointer-events-auto -ml-1 flex min-h-11 items-center gap-2.5 rounded-xl pr-2 text-left"><Icon name="pin" /><span className="leading-tight"><span className="block text-[13px]">Deliver to</span><b className="text-[17px]">{home.text}</b></span><Icon name="down" size={18} /></button><Go href="/search" aria-label="Search" className="round pointer-events-auto"><Icon name="search" /></Go></div>
        <h1 className="mt-3 text-[35px]">Spin the table.</h1>
      </div>
    </section>
    <div className="sheet pt-6 pb-24">
      <div className="mb-4 flex items-baseline justify-between px-5"><h2 className="text-[30px]" aria-live="polite">{kind.name}</h2><Go href={`/search?kind=${kind.name}`} className="flex items-center gap-1 rounded-lg font-semibold text-soft">See all {n}<Icon name="next" size={17} /></Go></div>
      <div key={kind.name} className="row fade gap-3">{near.map((r) => <PlaceCard key={r.place.slug} place={r.place} home={home.at} />)}</div>
      {last && <section className="mt-9 px-5"><h2 className="mb-3 text-[24px]">Order it again</h2><Go href={`/orders/${last.id}`} className="flex items-center gap-3 rounded-[22px] bg-blush p-3.5"><span className="flex">{last.lines.slice(0, 2).map((l, i) => <Dish key={l.id} file={l.dish ?? "prawn-ramen"} size={62} className={i ? "-ml-6" : ""} />)}</span><span className="min-w-0 flex-1"><b className="block text-[18px]">{placeOf(last.place)?.name}</b><span className="block truncate text-soft">{last.lines.length} {last.lines.length === 1 ? "dish" : "dishes"}</span></span><Icon name="again" /></Go></section>}
      <section className="mt-9"><div className="mb-4 flex items-baseline justify-between px-5"><h2 className="text-[24px]">Deals worth a look</h2><Go href="/deals" className="flex items-center gap-1 rounded-lg font-semibold text-soft">All deals<Icon name="next" size={17} /></Go></div>
        <div className="row gap-3">{deals.slice(0, 4).map((d) => <Go key={d.slug} href={`/deals/${d.slug}`} className="relative h-[150px] w-[218px] overflow-hidden rounded-[24px] p-4" style={{ background: d.color }}><Dish file={d.plate} size={138} big="-m" className="absolute -right-9 -bottom-9" /><b className="relative block w-[130px] text-[21px] leading-[1.1]">{d.name}</b><span className="absolute bottom-3.5 left-4 text-[22px] font-extrabold">{short(d.price)}</span></Go>)}</div></section>
      <section className="mt-9 px-5"><h2 className="mb-4 text-[24px]">Everywhere near you</h2><div className="grid gap-6">{find({ words: "", kind: null, free: false, quick: false, top: false, sort: "near" }, home.at).map((r) => <PlaceCard key={r.place.slug} wide place={r.place} home={home.at} />)}</div></section>
      <Concept className="mt-10 px-5" />
    </div>
    {ask && <AddressSheet onClose={() => setAsk(false)} />}
  </Screen>;
}
export function Concept({ className = "" }: { className?: string }) { return <p className={`text-[14px] text-soft ${className}`}>Hotfoot is a concept project by <a className="font-semibold text-ink underline" href="https://oderindestephen.com">Oderinde Stephen</a>. The town, the restaurants and the riders are made up, and nothing is charged or delivered.</p>; }
