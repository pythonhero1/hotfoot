"use client";
import { useMemo, useRef, useState } from "react";
import { homeOf, named, newId, set, useReady, useStore, get, type Address } from "@/lib/store";
import { useMove } from "@/lib/move";
import type { Point } from "@/lib/town";
import { Icon } from "@/components/Icon";
import { Town } from "@/components/Town";
import { Bar, Field, Go, Screen, Sheet, toast } from "@/components/ui";
const icon = (l: string) => (l === "Home" ? "home" : l === "Work" ? "work" : "pin") as "home" | "work" | "pin";
export function AddressSheet({ onClose }: { onClose: () => void }) {
  const s = useStore();
  return <Sheet title="Deliver to" onClose={onClose}><fieldset><legend className="sr-only">Choose an address</legend>{s.addresses.map((a) => <label key={a.id} className="tick mb-2 flex cursor-pointer items-center gap-3.5 rounded-[20px] bg-mist p-3.5"><span className="round text-tomato"><Icon name={icon(a.label)} size={20} /></span><span className="flex-1"><b className="block text-[17px]">{a.label}</b><span className="text-soft">{a.text}</span></span><input type="radio" name="address" className="sr-only" checked={s.address === a.id} onChange={() => { set({ address: a.id }); toast(`Delivering to ${a.text}`); onClose(); }} /><span className="box !rounded-full"><Icon name="check" size={16} /></span></label>)}</fieldset><Go href="/address" onClick={onClose} className="big quiet mt-3"><Icon name="plus" />Add an address</Go></Sheet>;
}
export function AddressPage({ id }: { id?: string }) { const ready = useReady(); return <Edit key={String(ready)} old={id ? get().addresses.find((a) => a.id === id) : undefined} />; }
/** Slide the map under the pin; the street and number are read from the nearest road. */
function Edit({ old }: { old?: Address }) {
  const s = useStore(), { back } = useMove(), [at, setAt] = useState<Point>(old?.at ?? homeOf(s).at), [label, setLabel] = useState(old?.label ?? "Other"), [note, setNote] = useState(old?.note ?? ""), drag = useRef<{ x: number; y: number; at: Point } | null>(null), box = useRef<HTMLDivElement>(null), text = useMemo(() => named(at), [at]), W = 340;
  const clamp = (p: Point): Point => [Math.min(960, Math.max(40, p[0])), Math.min(965, Math.max(60, p[1]))];
  const save = () => { const a: Address = { id: old?.id ?? newId("a"), label, text, note: note.trim(), at }; set((v) => ({ addresses: old ? v.addresses.map((x) => (x.id === a.id ? a : x)) : [...v.addresses, a], address: old ? v.address : a.id })); toast("Address saved"); back("/account/addresses"); };
  const remove = () => { set((v) => { const left = v.addresses.filter((x) => x.id !== old!.id); return { addresses: left, address: v.address === old!.id ? left[0].id : v.address }; }); toast("Address removed"); back("/account/addresses"); };
  return <Screen className="flex flex-col" bottom={<div className="bg-white px-4 pt-2" style={{ paddingBottom: "calc(16px + var(--foot))" }}><button type="button" className="big" onClick={save}>Save address</button></div>}>
    <div ref={box} tabIndex={0} role="application" aria-label={`Map. Use the arrow keys to move the pin. Now at ${text}`} className="relative min-h-[300px] flex-1 cursor-grab touch-none overflow-hidden"
      onPointerDown={(e) => { if ((e.target as HTMLElement).closest("button")) return; drag.current = { x: e.clientX, y: e.clientY, at }; e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={(e) => { const d = drag.current; if (!d) return; const r = box.current!.getBoundingClientRect(), k = W / Math.max(r.width, r.height); setAt(clamp([d.at[0] - (e.clientX - d.x) * k, d.at[1] - (e.clientY - d.y) * k])); }} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
      onKeyDown={(e) => { const m = { ArrowLeft: [-14, 0], ArrowRight: [14, 0], ArrowUp: [0, -14], ArrowDown: [0, 14] }[e.key]; if (m) { e.preventDefault(); setAt(clamp([at[0] + m[0], at[1] + m[1]])); } }}>
      <div className="absolute inset-0"><Town view={`${at[0] - W / 2} ${at[1] - W / 2} ${W} ${W}`} label="Map of the town" /></div><div className="absolute inset-x-0 top-0"><Bar back="/account/addresses" className="!static" /></div>
      <span aria-hidden className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-full text-tomato"><svg width={56} height={70} viewBox="0 0 56 70"><ellipse cx={28} cy={66} rx={9} ry={3} fill="#2a102444" /><path d="M28 66C15 48 4 40 4 27a24 24 0 0 1 48 0c0 13-11 21-24 39Z" fill="currentColor" /><circle cx={28} cy={27} r={9} fill="#fff" /></svg></span></div>
    <div className="sheet -mt-7 px-5 pt-6 pb-3"><p className="text-soft">Slide the map to your door</p><h1 aria-live="polite" className="mt-0.5 mb-4 text-[30px]">{text}</h1><fieldset className="mb-4"><legend className="sr-only">Name this address</legend><div className="flex gap-2">{["Home", "Work", "Other"].map((l) => <label key={l} className="pill flex-1 cursor-pointer"><input type="radio" name="label" className="sr-only" checked={label === l} onChange={() => setLabel(l)} />{l}</label>)}</div></fieldset><Field label="Note for the rider" placeholder="Green door, second floor" maxLength={80} value={note} onChange={(e) => setNote(e.target.value)} />
      {old && s.addresses.length > 1 && <button type="button" onClick={remove} className="mt-3 flex min-h-11 items-center gap-2 font-semibold text-tomato"><Icon name="trash" size={18} />Remove this address</button>}</div></Screen>;
}
