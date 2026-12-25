import type { Metadata } from "next";
import { Details } from "@/screens/Account";
export const metadata: Metadata = { title: "Your details" };
export default function Page() { return <Details />; }
