"use client";
import { useEffect, useRef } from "react";
import { kinds } from "@/data/places";
import { servedBy } from "@/lib/rules";
const STEP = 360 / kinds.length, wrap = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180, mod = (n: number) => ((n % kinds.length) + kinds.length) % kinds.length;
/** Where a plate sits when the table has turned this far. The one at the front is the largest. */
function place(i: number, turn: number) {
  const a = wrap(i * STEP + turn), near = Math.max(0, 1 - Math.abs(a) / STEP), r = 196 + 12 * near, s = Math.sin((a * Math.PI) / 180), c = Math.cos((a * Math.PI) / 180), round = (n: number) => Math.round(n * 100) / 100;
  return { transform: `translate(calc(${round(195 + s * r)} * var(--u)), calc(${round(530 - c * r)} * var(--u))) rotate(${round(a)}deg) scale(${round((148 + 112 * near) / 260)})`, zIndex: near > 0.5 ? 3 : 2 };
}
export function Turntable({ front, onFront, onOpen }: { front: number; onFront: (i: number) => void; onOpen: (i: number, from: Element) => void }) {
  const box = useRef<HTMLDivElement>(null), plates = useRef<(HTMLButtonElement | null)[]>([]), turn = useRef(-front * STEP), frame = useRef(0), drag = useRef<{ x: number; at: number; t: number; v: number; moved: boolean } | null>(null), last = useRef(front), tell = useRef(onFront);
  useEffect(() => { tell.current = onFront; });
  const draw = () => {
    plates.current.forEach((p, i) => { if (p) { const s = place(i, turn.current); p.style.transform = s.transform; p.style.zIndex = String(s.zIndex); } });
    const f = mod(Math.round(-turn.current / STEP)); if (f !== last.current) { last.current = f; navigator.vibrate?.(6); tell.current(f); }
  };
  const spin = (to: number) => {
    cancelAnimationFrame(frame.current); if (matchMedia("(prefers-reduced-motion: reduce)").matches) { turn.current = to; return draw(); }
    let v = (drag.current?.v ?? 0) * 16, before = 0;
    const step = (now: number) => { const n = before ? Math.min(3, (now - before) / 16.7) : 1; before = now; v += (to - turn.current) * 0.022 * n; v *= Math.pow(0.8, n); turn.current += v * n; if (Math.abs(to - turn.current) < 0.05 && Math.abs(v) < 0.05) { turn.current = to; draw(); return; } draw(); frame.current = requestAnimationFrame(step); };
    frame.current = requestAnimationFrame(step);
  };
  const show = (i: number) => spin(turn.current - wrap(i * STEP + turn.current));
  // Coming back to the screen, the saved plate is only known once the page has loaded.
  useEffect(() => { if (front !== last.current && !drag.current) { last.current = front; turn.current = -front * STEP; draw(); } }, [front]);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  return <div ref={box} role="group" aria-label="The table. Spin it to choose what to eat" className="absolute inset-0 touch-pan-y select-none"
    onPointerDown={(e) => { if (e.button) return; cancelAnimationFrame(frame.current); drag.current = { x: e.clientX, at: turn.current, t: e.timeStamp, v: 0, moved: false }; }}
    onPointerMove={(e) => { const d = drag.current; if (!d || !box.current) return; if (!d.moved) { if (Math.abs(e.clientX - d.x) < 6) return; d.moved = true; d.x = e.clientX; box.current.setPointerCapture(e.pointerId); return; }
      const before = turn.current; turn.current = d.at + ((e.clientX - d.x) / ((208 * box.current.clientWidth) / 390)) * 57.3; const dt = Math.max(1, e.timeStamp - d.t); d.v = d.v * 0.6 + ((turn.current - before) / dt) * 0.4; d.t = e.timeStamp; draw(); }}
    onPointerUp={(e) => { const d = drag.current; if (d && !d.moved && !(e.target as Element).closest("button")) spin(Math.round(turn.current / STEP) * STEP); if (d?.moved) spin(Math.round((turn.current + Math.max(-260, Math.min(260, d.v * 260))) / STEP) * STEP); setTimeout(() => { drag.current = null; }); }}
    onPointerCancel={() => { if (drag.current?.moved) spin(Math.round(turn.current / STEP) * STEP); drag.current = null; }}
    onKeyDown={(e) => { const by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (by) { e.preventDefault(); const i = mod(last.current + by); show(i); plates.current[i]?.focus({ preventScroll: true }); } }}>
    <div className="wheel dark-focus">{kinds.map((k, i) => { const n = servedBy(k.name).length; return <button key={k.name} ref={(e) => { plates.current[i] = e; }} type="button" aria-pressed={i === front} aria-label={`${k.name}, ${n} places`} className="plate" style={place(i, -front * STEP)}
      onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) show(i); }} onClick={(e) => { if (drag.current?.moved) return; if (i === last.current && Math.abs(wrap(i * STEP + turn.current)) < 6) onOpen(i, e.currentTarget); else show(i); }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/food/${k.plate}-m.webp`} alt="" width={440} height={440} draggable={false} fetchPriority={i === 0 ? "high" : "auto"} /></button>; })}</div>
  </div>;
}
