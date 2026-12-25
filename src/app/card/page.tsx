import type { Metadata } from "next";
import { AddCard } from "@/screens/Account";
export const metadata: Metadata = { title: "Add a card" };
export default function Page() { return <AddCard />; }
