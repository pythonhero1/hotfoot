"use client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { isPlate, styles, usual, type Dish as D, type Place, type Style } from "@/data/places";
import { money, opening, priceOf } from "@/lib/rules";
import { addLine, get, useReady, useStore } from "@/lib/store";
import { useMove } from "@/lib/move";
import { useMinute } from "@/lib/now";
import { Icon } from "@/components/Icon";
import { Back, Screen, Stepper, toast } from "@/components/ui";
import { useAdd } from "./Place";
const ground: Record<Style, [string, string]> = { noodles: ["#ffc93c", "#ffd766"], pizza: ["#ff9fb2", "#ffb6c5"], taco: ["#a9d6e5", "#c1e3ee"], bowl: ["#bfe3a5", "#d0ecbb"], burger: ["#ffc93c", "#ffd766"], grill: ["#ffb48a", "#ffc6a4"], brunch: ["#ff9fb2", "#ffb6c5"], drink: ["#a9d6e5", "#c1e3ee"], plain: ["#ffd9a8", "#ffe5c3"] };
/** The page as it first arrives, before the address is read for a dish that is being changed. */
export function DishView(p: { place: Place; dish: D }) { return <Inner {...p} edit={null} />; }
export function DishPage(p: { place: Place; dish: D }) { const edit = useSearchParams().get("edit"), ready = useReady(); return <Inner key={`${edit}${edit ? ready : ""}`} {...p} edit={edit} />; }
function Inner({ place, dish, edit }: { place: Place; dish: D; edit: string | null }) {
  const old = useState(() => (edit ? get().basket.lines.find((l) => l.id === edit) : undefined))[0], opts = styles[dish.style], { back } = useMove(), now = useMinute(), { add, sheet } = useAdd(place), mine = useStore().orders.filter((o) => o.lines.some((l) => l.dish === dish.slug)).length;
  const [pick, setPick] = useState(old?.pick ?? usual(dish.style)), [extras, setExtras] = useState<string[]>(old?.extras ?? []), [n, setN] = useState(old?.count ?? 1), [note, setNote] = useState(old?.note ?? ""), [turn, setTurn] = useState(0);
  const o = opening(place, new Date(now)), open = !now || o.open, each = priceOf(dish, pick, extras), round = isPlate(dish.slug), [a, b] = ground[dish.style];
  const put = () => add(() => { addLine(place.slug, { dish: dish.slug, pick, extras, note: note.trim() || undefined, count: n }, old?.id); toast(old ? "Basket updated" : `${dish.name} added`); back(`/place/${place.slug}`); });
  const share = async () => { const url = location.origin + location.pathname; try { if (navigator.share) await navigator.share({ title: `${dish.name} at ${place.name}`, url }); else { await navigator.clipboard.writeText(url); toast("Link copied"); } } catch {} };
  return <Screen ground={a} bottom={<div className="relative z-10 flex gap-2.5 bg-white px-4 pt-2.5" style={{ paddingBottom: "calc(16px + var(--foot))" }}><div className="flex items-center rounded-full bg-mist px-1"><Stepper n={n} set={setN} name={dish.name} /></div><button type="button" className="big split num !px-5" disabled={!open} onClick={put}><span>{open ? (old ? "Update" : "Add to basket") : o.text}</span><span>{money(each * n)}</span></button></div>}>
    <div className="sticky top-0 z-20 h-0"><div className="flex justify-between px-[18px]" style={{ paddingTop: "calc(10px + var(--top))" }}><Back to={`/place/${place.slug}`} className="shadow-md" /><button type="button" onClick={share} aria-label="Share this dish" className="round shadow-md"><Icon name="share" size={20} /></button></div></div>
    <div className="sticky top-0 overflow-hidden" style={{ height: round ? "calc(412 * var(--u) + var(--top) / 2)" : "calc(360 * var(--u) + var(--top) / 2)", background: a }}>
      {round ? <><span className="absolute rounded-full" style={{ width: "calc(560 * var(--u))", height: "calc(560 * var(--u))", left: "calc(-85 * var(--u))", top: "calc(-70 * var(--u))", background: b }} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/food/${dish.slug}.webp`} alt={dish.name} width={720} height={720} fetchPriority="high" className="absolute drop-shadow-[0_22px_20px_#6b2a0a77] transition-[rotate] duration-700 ease-out" style={{ width: "calc(368 * var(--u))", height: "calc(368 * var(--u))", left: "calc(11 * var(--u))", bottom: "calc(12 * var(--u))", rotate: `${turn - 12}deg`, viewTransitionName: "plate" }} /></>
        /* eslint-disable-next-line @next/next/no-img-element */
        : <img src={`/food/${dish.slug}.webp`} alt={dish.name} width={860} height={774} fetchPriority="high" className="h-full w-full object-cover" />}
    </div>
    <div className="sheet -mt-7 px-5 pt-6 pb-6"><div className="flex items-start justify-between gap-4"><h1 className="text-[35px]">{dish.name}</h1><b className="num pt-1.5 text-[22px]">{money(dish.price)}</b></div><p className="mt-2 text-[17px] text-soft">{dish.about}.</p>{mine > 0 && <p className="mt-2 font-semibold">You’ve ordered this {mine === 1 ? "once" : `${mine} times`}.</p>}
      {opts.pick && <fieldset className="mt-5"><legend className="mb-2.5 text-[18px] font-bold">{opts.pick.name}</legend><div className="flex flex-wrap gap-2">{opts.pick.choices.map((c) => <label key={c.name} className="pill cursor-pointer"><input type="radio" name="pick" className="sr-only" checked={pick === c.name} onChange={() => { setPick(c.name); setTurn(turn + 24); }} />{c.name}{c.price ? <span className="num text-[13px]">{c.price > 0 ? "+" : ""}{money(c.price)}</span> : null}</label>)}</div></fieldset>}
      {opts.extras.length > 0 && <fieldset className="mt-5"><legend className="mb-1 text-[18px] font-bold">Add something?</legend>{opts.extras.map((e) => { const on = extras.includes(e.name); return <label key={e.name} className="tick flex min-h-[50px] cursor-pointer items-center gap-3 border-b border-line text-[17px] font-semibold last:border-0"><input type="checkbox" className="sr-only" checked={on} onChange={() => { setExtras(on ? extras.filter((x) => x !== e.name) : [...extras, e.name]); setTurn(turn + (on ? -40 : 40)); }} /><span className="box"><Icon name="check" size={17} /></span><span className="flex-1">{e.name}</span><span className="num text-soft">{e.price ? money(e.price) : "Free"}</span></label>; })}</fieldset>}
      <label className="mt-5 block"><span className="mb-2 block text-[18px] font-bold">Note for the kitchen</span><textarea className="field" rows={2} maxLength={140} placeholder="Sauce on the side, please" value={note} onChange={(e) => setNote(e.target.value)} /></label></div>{sheet}
  </Screen>;
}
