import type { Metadata } from "next";
import { Basket } from "@/screens/Basket";
export const metadata: Metadata = { title: "Your basket" };
export default function Page() { return <Basket />; }
