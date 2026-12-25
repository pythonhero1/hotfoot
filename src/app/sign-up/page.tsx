import type { Metadata } from "next";
import { SignUp } from "@/screens/Account";
export const metadata: Metadata = { title: "Make an account" };
export default function Page() { return <SignUp />; }
