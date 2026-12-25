"use client";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, type ReactNode } from "react";
import { arrived, pop } from "@/lib/move";
import { useMinute } from "@/lib/now";
import { Toast } from "./ui";
const light = /^\/$|^\/place\/[^/]+$|^\/(welcome|sign-in|sign-up|verify|recover|account)$/;
export function Shell({ children, beside }: { children: ReactNode; beside: ReactNode }) {
  const path = usePathname(), now = useMinute();
  useLayoutEffect(() => { arrived(); }, [path]);
  useEffect(() => { addEventListener("popstate", pop); return () => removeEventListener("popstate", pop); }, []);
  return <>{beside}<div className="phone"><div className={`clock ${light.test(path) ? "text-white" : ""}`} aria-hidden><span className="num">{now ? new Date(now).toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit" }) : ""}</span><span className="h-3 w-6 rounded-[4px] border-[1.5px] border-current p-[1.5px]"><span className="block h-full w-3/4 rounded-[1.5px] bg-current" /></span></div><div id="app" className="absolute inset-0">{children}</div><div id="over" className="contents" /><Toast /></div></>;
}
