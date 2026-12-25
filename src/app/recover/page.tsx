import type { Metadata } from "next";
import { Recover } from "@/screens/Account";
export const metadata: Metadata = { title: "Forgot password" };
export default function Page() { return <Recover />; }
