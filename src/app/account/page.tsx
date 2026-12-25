import type { Metadata } from "next";
import { Account } from "@/screens/Account";
export const metadata: Metadata = { title: "Your account" };
export default function Page() { return <Account />; }
