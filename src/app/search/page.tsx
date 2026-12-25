import type { Metadata } from "next";
import { Suspense } from "react";
import { Search, SearchView } from "@/screens/Search";
export const metadata: Metadata = { title: "Search" };
export default function Page() { return <Suspense fallback={<SearchView first={null} />}><Search /></Suspense>; }
