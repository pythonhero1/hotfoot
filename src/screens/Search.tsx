"use client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { kinds } from "@/data/places";
import { find, money, type Filter } from "@/lib/rules";
import { homeOf, useStore } from "@/lib/store";
import { Icon } from "@/components/Icon";
import { Back, BasketBar, Dish, Empty, Go, Screen, Sheet } from "@/components/ui";
import { PlaceCard } from "./Home";
export function Search() { return <SearchView first={useSearchParams().get("kind")} />; }
export function SearchView({ first }: { first: string | null }) {
  const s = useStore(), home = homeOf(s), [f, setF] = useState<Filter>({ words: "", kind: first, free: false, quick: false, top: false, sort: "near" }), [ask, setAsk] = useState(false), put = (p: Partial<Filter>) => setF({ ...f, ...p }), found = find(f, home.at), used = [f.free, f.quick, f.top, f.sort !== "near"].filter(Boolean).length;
  return <Screen bottom={<BasketBar />}><header className="sticky top-0 z-10 bg-white pb-3" style={{ paddingTop: "calc(10px + var(--top))" }}>
    <div className="flex items-center gap-2 px-[18px]"><Back to="/" className="bg-mist" /><h1 className="sr-only">Search</h1><label className="relative flex-1"><span className="sr-only">Search for a dish or a place</span><Icon name="search" size={20} className="absolute top-1/2 left-4 -translate-y-1/2 text-soft" /><input type="search" className="field !h-11 !rounded-full !pl-11" placeholder="Dish or place" value={f.words} onChange={(e) => put({ words: e.target.value })} enterKeyHint="search" /></label><button type="button" onClick={() => setAsk(true)} aria-label={used ? `Filters, ${used} on` : "Filters"} className="round relative bg-mist"><Icon name="filter" size={20} />{used > 0 && <span className="absolute -top-0.5 -right-0.5 grid size-5 place-items-center rounded-full bg-tomato text-[12px] font-bold text-white">{used}</span>}</button></div>
    <div className="row mt-3 gap-2" role="group" aria-label="Kind of food">{[null, ...kinds.map((k) => k.name), "Burgers", "Grill"].map((k) => <button key={k ?? "all"} type="button" className="pill" aria-pressed={f.kind === k} onClick={() => put({ kind: k })}>{k ?? "All"}</button>)}</div></header>
    <div className="px-5 pt-1 pb-28"><p role="status" className="mb-4 text-soft">{found.length} {found.length === 1 ? "place" : "places"}{f.words && ` for “${f.words.trim()}”`}</p>
      {found.length ? <div className="grid gap-7">{found.map((r) => <div key={r.place.slug}><PlaceCard wide place={r.place} home={home.at} />{r.hits.slice(0, 3).map((d) => <Go data-row key={d.slug} href={`/place/${r.place.slug}/${d.slug}`} className="mt-2 flex items-center gap-3 rounded-2xl bg-mist p-2 pr-4"><Dish plate file={d.slug} size={48} /><b className="flex-1">{d.name}</b><span className="num font-semibold">{money(d.price)}</span></Go>)}</div>)}</div> : <Empty plate="walnut-salad" title="Nothing on the table" text="Try another dish, or take a filter off."><button type="button" className="big !w-auto" onClick={() => setF({ words: "", kind: null, free: false, quick: false, top: false, sort: "near" })}>Show every place</button></Empty>}</div>
    {ask && <Sheet title="Filters" onClose={() => setAsk(false)}><fieldset className="mb-6"><legend className="mb-2.5 text-[18px] font-bold">Show first</legend><div className="flex flex-wrap gap-2">{([["near", "Nearest"], ["quick", "Fastest"], ["rating", "Best rated"]] as const).map(([v, n]) => <label key={v} className="pill"><input type="radio" name="sort" className="sr-only" checked={f.sort === v} onChange={() => put({ sort: v })} />{n}</label>)}</div></fieldset>
      <fieldset className="mb-6"><legend className="mb-1 text-[18px] font-bold">Only places with</legend>{([["free", "Free delivery"], ["quick", "Food in 20 minutes or less"], ["top", "A rating of 4.7 or more"]] as const).map(([k, n]) => <label key={k} className="tick flex min-h-12 cursor-pointer items-center gap-3 text-[17px] font-semibold"><input type="checkbox" className="sr-only" checked={f[k]} onChange={(e) => put({ [k]: e.target.checked })} /><span className="box"><Icon name="check" size={17} /></span>{n}</label>)}</fieldset>
      <button type="button" className="big" onClick={() => setAsk(false)}>Show {found.length} {found.length === 1 ? "place" : "places"}</button></Sheet>}
  </Screen>;
}
