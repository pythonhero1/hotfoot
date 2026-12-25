import type { MetadataRoute } from "next";
import { deals, places } from "@/data/places";
import { siteUrl } from "@/lib/site";
export default function sitemap(): MetadataRoute.Sitemap { return ["", "/deals", "/search", ...places.map((p) => `/place/${p.slug}`), ...deals.map((d) => `/deals/${d.slug}`)].map((p) => ({ url: siteUrl + p })); }
