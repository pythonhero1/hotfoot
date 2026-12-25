"use client";
import { useEffect, useRef, useState } from "react";
import { usual, type Dish as D, type Place as P } from "@/data/places";
import { dealsOf, delivery, money, opening, running, saving, short, span } from "@/lib/rules";
import { addLine, homeOf, useStore } from "@/lib/store";
import { useMinute } from "@/lib/now";
import { Icon } from "@/components/Icon";
import { Back, BasketBar, Dish, Go, Screen, Sheet, Stars, toast } from "@/components/ui";
import { Heart } from "./Home";

/** Asks before a basket from one place is swapped for another. */
export function useAdd(place: P) {
  const s = useStore(), [ask, setAsk] = useState<(() => void) | null>(null);
  const add = (act: () => void) => (s.basket.place && s.basket.place !== place.slug ? setAsk(() => act) : act());
  return { add, sheet: ask && <Sheet title="Start a new basket?" onClose={() => setAsk(null)}><p className="mb-6 text-[17px] text-soft">Your basket has dishes from another place. One rider can only pick up from one kitchen.</p><button type="button" className="big mb-2.5" onClick={() => { const act = ask; setAsk(null); act(); }}>Start a new basket</button><button type="button" className="big quiet" onClick={() => setAsk(null)}>Keep my basket</button></Sheet> };
}
function Row({ place, dish, open, add }: { place: P; dish: D; open: boolean; add: (act: () => void) => void }) {
  const s = useStore(), n = s.basket.place === place.slug ? s.basket.lines.filter((l) => l.dish === dish.slug).reduce((t, l) => t + l.count, 0) : 0;
  return <li data-row className="relative flex items-center gap-3.5 border-b border-line py-2.5 last:border-0"><Dish plate file={dish.slug} size={92} className={n ? "transition-[rotate] duration-500" : "transition-[rotate] duration-500"} /><div className="min-w-0 flex-1"><Go href={`/place/${place.slug}/${dish.slug}`} className="rounded-lg text-[18px] font-bold after:absolute after:inset-0">{dish.name}</Go><p className="text-[14px] text-soft">{dish.about}</p><b className="num text-[17px]">{money(dish.price)}</b></div>
    <button type="button" disabled={!open} aria-label={`Add ${dish.name}${n ? `, ${n} in basket` : ""}`} onClick={() => add(() => { addLine(place.slug, { dish: dish.slug, pick: usual(dish.style), extras: [], count: 1 }); toast(`${dish.name} added`); })} className={`round z-10 text-[18px] font-bold disabled:opacity-40 ${n ? "!bg-tomato !text-white" : "!bg-blush !text-tomato"}`}><span key={n} className="pop">{n || <Icon name="plus" />}</span></button></li>;
}
export function Place({ place }: { place: P }) {
  const s = useStore(), now = useMinute(), date = new Date(now), o = opening(place, date), open = !now || o.open, t = delivery(place, homeOf(s).at), { add, sheet } = useAdd(place), sections = [...new Set(place.menu.map((d) => d.section))], offers = dealsOf(place.slug), all = [...sections, ...(offers.length ? ["Deals"] : []), "Reviews"], [on, setOn] = useState(all[0]), body = useRef<HTMLDivElement>(null), bar = useRef<HTMLDivElement>(null), still = useRef(0);
  const id = (n: string) => "s-" + n.toLowerCase().replace(/\W+/g, "-");
  useEffect(() => { const scroller = body.current!.closest<HTMLElement>(".scroll")!, look = () => { if (Date.now() < still.current) return; const top = scroller.getBoundingClientRect().top + 170; let hit = 0; body.current!.querySelectorAll("section").forEach((x, i) => { if (x.getBoundingClientRect().top < top) hit = i; }); if (scroller.scrollTop + scroller.clientHeight > scroller.scrollHeight - 4) hit = body.current!.querySelectorAll("section").length - 1; setOn(body.current!.querySelectorAll("section")[hit].dataset.name!); }; scroller.addEventListener("scroll", look, { passive: true }); return () => scroller.removeEventListener("scroll", look); }, []);
  useEffect(() => { const b = bar.current, p = b?.querySelector<HTMLElement>('[aria-current="true"]'); if (b && p) b.scrollTo({ left: p.offsetLeft - 20, behavior: "smooth" }); }, [on]);
  return <Screen bottom={<BasketBar />}>
    <div className="sticky top-0 z-20 h-0"><div className="flex justify-between px-[18px]" style={{ paddingTop: "calc(10px + var(--top))" }}><Back to="/" className="shadow-md" /><span className="flex gap-2.5"><Go href="/search" aria-label="Search" className="round shadow-md"><Icon name="search" /></Go><Heart place={place} className="shadow-md" /></span></div></div>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <div className="sticky top-0 h-[272px]"><img src={`/food/place-${place.slug}.webp`} alt="" width={860} height={620} className="h-full w-full object-cover" /><span className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-ink/70 to-transparent" /></div>
    <div className="sheet -mt-8 pt-6 pb-28">
      <div className="px-5"><h1 className="text-[35px]">{place.name}</h1><p className="mt-1.5 text-soft">{place.about}</p>
        <ul className="mt-3.5 flex flex-wrap gap-x-[18px] gap-y-2 font-semibold"><li className="flex items-center gap-1.5"><Icon name="star" size={17} fill className="text-corn" />{place.rating} ({place.ratings})</li><li className="flex items-center gap-1.5"><Icon name="clock" size={17} /><span className="sr-only">Food in </span>{span(place.prep + t.ride)}</li><li className="flex items-center gap-1.5"><Icon name="bike" size={18} />{t.fee ? <>{short(t.fee)}<span className="sr-only"> delivery</span></> : "Free delivery"}</li></ul>
        {!open && <p role="status" className="mt-4 flex items-center gap-2.5 rounded-2xl bg-butter px-4 py-3 font-semibold"><Icon name="clock" size={19} />Closed now. {o.text}. You can still look at the menu.</p>}</div>
      <div className="sticky z-10 mt-3 bg-white py-2.5" style={{ top: "calc(54px + var(--top))" }}><div ref={bar} className="row relative gap-2" role="group" aria-label="Parts of the menu">{all.map((n) => <button key={n} type="button" aria-current={on === n ? "true" : undefined} className="pill" onClick={(e) => { still.current = Date.now() + 700; setOn(n); const main = e.currentTarget.closest<HTMLElement>(".scroll")!, to = document.getElementById(id(n))!; main.scrollTo({ top: main.scrollTop + to.getBoundingClientRect().top - main.getBoundingClientRect().top - 158, behavior: "smooth" }); }}>{n}</button>)}</div></div>
      <div ref={body} className="px-5">
        {sections.map((n) => <section key={n} id={id(n)} data-name={n} aria-labelledby={id(n) + "h"}><h2 id={id(n) + "h"} className={n === sections[0] ? "sr-only" : "mt-6 mb-1 text-[23px]"}>{n}</h2><ul>{place.menu.filter((d) => d.section === n).map((d) => <Row key={d.slug} place={place} dish={d} open={open} add={add} />)}</ul></section>)}
        {offers.length > 0 && <section id={id("Deals")} data-name="Deals"><h2 className="mt-6 mb-3 text-[23px]">Deals</h2><div className="grid gap-3">{offers.map((d) => <Go key={d.slug} href={`/deals/${d.slug}`} className="relative flex min-h-[112px] flex-col justify-between overflow-hidden rounded-[24px] p-4" style={{ background: d.color }}><Dish file={d.plate} size={150} big="-m" className="absolute -top-5 -right-9" /><b className="relative max-w-[190px] text-[21px] leading-tight">{d.name}</b><span className="relative font-semibold">{short(d.price)}, save {short(saving(d))}{now && !running(d, date) ? `. ${d.when}` : ""}</span></Go>)}</div></section>}
        <section id={id("Reviews")} data-name="Reviews"><h2 className="mt-7 mb-3 text-[23px]">Reviews</h2><div className="mb-4 flex items-center gap-4"><span className="text-[52px] leading-none font-extrabold tracking-tight">{place.rating}</span><span><Stars n={Math.round(place.rating)} size={20} /><span className="mt-1 block text-soft">From {place.ratings} ratings</span></span></div>
          <ul className="grid gap-2.5">{[...s.orders.filter((r) => r.place === place.slug && r.stars?.text).map((r) => ({ name: "You", stars: r.stars!.place, text: r.stars!.text })), ...place.reviews].map((r, i) => <li key={i} className="rounded-[20px] bg-mist p-4"><span className="flex items-center justify-between"><b>{r.name}</b><Stars n={r.stars} /></span><p className="mt-1.5">{r.text}</p></li>)}</ul></section>
      </div>
    </div>{sheet}
  </Screen>;
}
