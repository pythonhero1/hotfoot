import type { Metadata } from "next";
import { Orders } from "@/screens/Orders";
export const metadata: Metadata = { title: "Your orders" };
export default function Page() { return <Orders />; }
