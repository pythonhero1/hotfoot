import type { Metadata } from "next";
import { Addresses } from "@/screens/Account";
export const metadata: Metadata = { title: "Addresses" };
export default function Page() { return <Addresses />; }
