import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { dishOf, placeOf, places } from "@/data/places";
import { DishPage, DishView } from "@/screens/DishPage";
type Props = { params: Promise<{ place: string; dish: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => places.flatMap((p) => p.menu.map((d) => ({ place: p.slug, dish: d.slug })));
export async function generateMetadata({ params }: Props): Promise<Metadata> { const { place, dish } = await params, d = dishOf(place, dish); return { title: `${d?.name} at ${placeOf(place)?.name}`, description: d && `${d.about}.` }; }
export default async function Page({ params }: Props) { const { place, dish } = await params, p = placeOf(place), d = dishOf(place, dish); if (!p || !d) notFound(); return <Suspense fallback={<DishView place={p} dish={d} />}><DishPage place={p} dish={d} /></Suspense>; }
