import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { placeOf, places } from "@/data/places";
import { Place } from "@/screens/Place";
type Props = { params: Promise<{ place: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => places.map((p) => ({ place: p.slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> { const p = placeOf((await params).place); return { title: p?.name, description: p && `${p.about}. A made-up restaurant in the Hotfoot concept app.` }; }
export default async function Page({ params }: Props) { const p = placeOf((await params).place); if (!p) notFound(); return <Place place={p} />; }
