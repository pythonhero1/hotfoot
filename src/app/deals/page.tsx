import type { Metadata } from "next";
import { Deals } from "@/screens/Deals";
export const metadata: Metadata = { title: "Deals near you" };
export default function Page() { return <Deals />; }
