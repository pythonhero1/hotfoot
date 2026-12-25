"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type ComponentProps, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { isPlate } from "@/data/places";
import { recall, remember, useMove } from "@/lib/move";
import { count, money, quote } from "@/lib/rules";
import { useStore } from "@/lib/store";
import { Icon, type IconName } from "./Icon";

/** A link that moves like an app: the new screen slides in, and a plate inside the same row grows into place. */
export function Go({ href, how, onClick, ...rest }: ComponentProps<typeof Link> & { href: string; how?: "push" | "tab" }) {
  const { go } = useMove(); return <Link href={href} {...rest} onClick={(e) => { onClick?.(e); if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); go(href, how, e.currentTarget); }} />;
}
/** A dish: a round plate if it was photographed from above, a round crop if not. */
export function Dish({ file, size, className = "", big, eager, plate }: { file: string; size: number; className?: string; big?: "" | "-m" | "-s"; eager?: boolean; plate?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/food/${file}${big ?? "-s"}.webp`} alt="" width={size} height={size} loading={eager ? undefined : "lazy"} decoding={eager ? undefined : "async"} data-plate={plate ? file : undefined} className={`disc flex-none ${isPlate(file) ? "drop-shadow-[0_6px_7px_#2a102440]" : ""} ${className}`} style={{ width: size, height: size }} />;
}
export function Screen({ children, bottom, nav, ground, className = "" }: { children: ReactNode; bottom?: ReactNode; nav?: boolean; ground?: string; className?: string }) {
  const path = usePathname(), at = useRef<HTMLDivElement>(null); useLayoutEffect(() => { if (at.current) at.current.scrollTop = recall(path); }, [path]);
  return <div className="screen" style={ground ? { ["--ground" as string]: ground } : undefined}><main className="flex min-h-0 flex-1 flex-col"><div ref={at} className={`scroll ${className}`} onScroll={(e) => remember(path, e.currentTarget.scrollTop)}>{children}</div>{bottom}</main>{nav && <Nav />}</div>;
}
const tabs: { href: string; name: string; icon: IconName }[] = [{ href: "/", name: "Table", icon: "table" }, { href: "/deals", name: "Deals", icon: "deal" }, { href: "/orders", name: "Orders", icon: "orders" }, { href: "/account", name: "Account", icon: "user" }];
function Nav() {
  const path = usePathname();
  return <nav aria-label="Main" className="relative z-20 flex justify-around border-t border-line bg-white px-3 pt-1.5" style={{ paddingBottom: "calc(8px + var(--foot))" }}>{tabs.map((t) => { const on = path === t.href; return <Go key={t.href} href={t.href} how="tab" aria-current={on ? "page" : undefined} className={`grid w-20 justify-items-center gap-0.5 rounded-2xl py-1.5 text-[13px] font-semibold ${on ? "text-tomato" : "text-soft"}`}><Icon name={t.icon} size={24} />{t.name}</Go>; })}</nav>;
}
export function BasketBar({ inset = true }: { inset?: boolean }) {
  const s = useStore(), n = count(s.basket); if (!n) return null;
  return <div className={`pointer-events-none relative z-10 h-0 ${inset ? "" : ""}`}><div className="up absolute inset-x-4 bottom-3"><Go href="/basket" className="big split pointer-events-auto shadow-[0_14px_26px_-8px_#db341299]"><span>View basket</span><span className="num">{n} {n === 1 ? "dish" : "dishes"}, {money(quote({ ...s.basket, code: null }, 0).dishes)}</span></Go></div></div>;
}
export function Back({ to, className = "" }: { to: string; className?: string }) { const { back } = useMove(); return <button type="button" onClick={() => back(to)} aria-label="Back" className={`round ${className}`}><Icon name="left" /></button>; }
export function Bar({ title, back, right, className = "" }: { title?: string; back: string; right?: ReactNode; className?: string }) {
  return <header className={`sticky top-0 z-20 flex items-center justify-between gap-3 px-[18px] pb-2 ${className}`} style={{ paddingTop: "calc(10px + var(--top))" }}><Back to={back} className="shadow-[0_2px_10px_#2a102414]" />{title && <h1 className="text-[19px] font-bold">{title}</h1>}{right ?? <span className="w-11" />}</header>;
}
export function Stars({ n, size = 15 }: { n: number; size?: number }) { return <span role="img" aria-label={`${n} out of 5 stars`} className="flex gap-0.5">{[1, 2, 3, 4, 5].map((i) => <Icon key={i} name="star" size={size} fill className={i <= n ? "text-corn" : "text-[#e5dae0]"} />)}</span>; }
export function Stepper({ n, set, name, least = 1 }: { n: number; set: (n: number) => void; name: string; least?: number }) {
  return <div role="group" aria-label={`How many ${name}`} className="flex items-center rounded-full bg-mist text-[18px] font-bold"><button type="button" className="grid size-11 place-items-center rounded-full disabled:opacity-40" onClick={() => set(n - 1)} disabled={n <= least} aria-label={`One fewer ${name}`}><Icon name={least === 0 && n === 1 ? "trash" : "minus"} size={18} /></button><span key={n} aria-live="polite" className="pop num min-w-5 text-center">{n}</span><button type="button" className="grid size-11 place-items-center rounded-full disabled:opacity-40" onClick={() => set(n + 1)} disabled={n >= 20} aria-label={`One more ${name}`}><Icon name="plus" size={18} /></button></div>;
}
export function Field({ label, error, hint, ...rest }: ComponentProps<"input"> & { label: string; error?: string; hint?: string }) {
  const id = useId(); return <div><label htmlFor={id} className="mb-1.5 block font-semibold">{label}</label><input id={id} className="field" aria-invalid={error ? true : undefined} aria-describedby={error || hint ? id + "m" : undefined} {...rest} />{(error || hint) && <p id={id + "m"} className={`mt-1.5 text-[14px] ${error ? "font-semibold text-tomato" : "text-soft"}`}>{error ?? hint}</p>}</div>;
}
export function Empty({ plate, title, text, children }: { plate: string; title: string; text: string; children?: ReactNode }) { return <div className="grid justify-items-center px-8 py-10 text-center"><Dish file={plate} size={190} big="-m" eager className="mb-7 -rotate-12" /><h2 className="text-[28px]">{title}</h2><p className="mt-2 mb-6 max-w-[270px] text-[17px] text-soft">{text}</p>{children}</div>; }

/** A panel that rises from the bottom of the app. Everything behind it is switched off until it closes. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const id = useId(), box = useRef<HTMLDivElement>(null), head = useRef<HTMLHeadingElement>(null), close = useRef(onClose), pull = useRef<number | null>(null); const ready = useSyncExternalStore(() => () => {}, () => true, () => false);
  useEffect(() => { close.current = onClose; });
  useEffect(() => {
    const app = document.getElementById("app"), before = document.activeElement as HTMLElement | null; app?.setAttribute("inert", ""); head.current?.focus({ preventScroll: true }); const key = (e: KeyboardEvent) => { if (e.key === "Escape") close.current(); }; addEventListener("keydown", key);
    return () => { app?.removeAttribute("inert"); removeEventListener("keydown", key); if (before?.isConnected) before.focus({ preventScroll: true }); };
  }, []);
  if (!ready) return null;
  return createPortal(<div className="absolute inset-0 z-50 flex flex-col justify-end"><button type="button" tabIndex={-1} aria-hidden className="fade absolute inset-0 bg-ink/55" onClick={onClose} />
    <div ref={box} role="dialog" aria-modal="true" aria-labelledby={id} className="sheet up flex max-h-[88%] flex-col">
      <div className="flex cursor-grab touch-none items-center justify-between gap-3 px-5 pt-5 pb-3" onPointerDown={(e) => { if ((e.target as HTMLElement).closest("button")) return; pull.current = e.clientY; e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={(e) => { if (pull.current !== null && box.current) box.current.style.translate = `0 ${Math.max(0, e.clientY - pull.current)}px`; }} onPointerUp={(e) => { if (pull.current === null) return; const d = e.clientY - pull.current; pull.current = null; if (d > 90) onClose(); else if (box.current) box.current.style.translate = ""; }} onPointerCancel={() => { pull.current = null; if (box.current) box.current.style.translate = ""; }}><h2 id={id} ref={head} tabIndex={-1} className="text-[26px] outline-none" style={{ boxShadow: "none" }}>{title}</h2><button type="button" onClick={onClose} aria-label="Close" className="round bg-mist"><Icon name="close" /></button></div>
      <div className="min-h-0 flex-1 overflow-y-auto px-5" style={{ paddingBottom: "calc(20px + var(--foot))" }}>{children}</div>
    </div></div>, document.getElementById("over")!);
}
let note: { id: number; text: string } | null = null; const heard = new Set<() => void>(); let hide: ReturnType<typeof setTimeout>;
const tell = (n: typeof note) => { note = n; heard.forEach((f) => f()); };
export function toast(text: string) { tell({ id: Date.now(), text }); clearTimeout(hide); hide = setTimeout(() => tell(null), 2600); }
export function Toast() { const n = useSyncExternalStore((f) => { heard.add(f); return () => heard.delete(f); }, () => note, () => null); return <div role="status" className="pointer-events-none absolute inset-x-0 z-[60] flex justify-center px-6" style={{ top: "calc(14px + var(--top))" }}>{n && <span key={n.id} className="pop rounded-full bg-ink px-5 py-3 text-center font-semibold text-white shadow-lg">{n.text}</span>}</div>; }
export function useAsk() { const [open, set] = useState<string | null>(null); return { open, show: (n: string) => set(n), hide: () => set(null) }; }
