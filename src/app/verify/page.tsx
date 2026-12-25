import type { Metadata } from "next";
import { Verify } from "@/screens/Account";
export const metadata: Metadata = { title: "Check your phone" };
export default function Page() { return <Verify />; }
