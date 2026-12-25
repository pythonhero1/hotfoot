"use client";
import type { ReactNode, Ref } from "react";
import { buildings, green, roads, sea } from "@/lib/town";
/** The map of the town. `view` is the part to show: left, top, width and height. */
export function Town({ view, children, svg, className = "", label }: { view: string; children?: ReactNode; svg?: Ref<SVGSVGElement>; className?: string; label: string }) {
  return <svg ref={svg} viewBox={view} preserveAspectRatio="xMidYMid slice" role="img" aria-label={label} className={`block h-full w-full bg-[#f8dfd5] ${className}`}><path d={sea} fill="#a9d6e5" /><path d={green} fill="#bcd9a4" stroke="#bcd9a4" strokeWidth={26} strokeLinejoin="round" /><path d={buildings} fill="#eec5b7" stroke="#eec5b7" strokeWidth={8} strokeLinejoin="round" /><path d={roads} fill="none" stroke="#fff" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />{children}</svg>;
}
