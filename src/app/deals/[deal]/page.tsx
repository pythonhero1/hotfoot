import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dealOf, deals } from "@/data/places";
import { DealPage } from "@/screens/Deals";
type Props = { params: Promise<{ deal: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => deals.map((d) => ({ deal: d.slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> { const d = dealOf((await params).deal); return { title: d?.name, description: d?.about }; }
export default async function Page({ params }: Props) { const d = dealOf((await params).deal); if (!d) notFound(); return <DealPage deal={d} />; }
