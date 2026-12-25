import type { Metadata } from "next";
import { AddressPage } from "@/screens/Address";
export const metadata: Metadata = { title: "Address" };
export default async function Page({ searchParams }: { searchParams: Promise<{ id?: string }> }) { return <AddressPage id={(await searchParams).id} />; }
