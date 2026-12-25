import type { Metadata } from "next";
import { Favourites } from "@/screens/Account";
export const metadata: Metadata = { title: "Favourites" };
export default function Page() { return <Favourites />; }
