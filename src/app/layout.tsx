import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import QRCode from "qrcode";
import { Mark } from "@/components/Logo";
import { Shell } from "@/components/Shell";
import { siteUrl } from "@/lib/site";
import "./globals.css";
const gabarito = localFont({ src: "../fonts/gabarito-latin-wght-normal.woff2", variable: "--font-gabarito", weight: "400 900", display: "swap" });
const description = "A food delivery app you order from by spinning the table. Pick a plate, choose your extras, slide to order and watch your rider cross the town. A concept project.";
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl), title: { default: "Hotfoot, order food by spinning the table (concept)", template: "%s | Hotfoot concept" }, description, appleWebApp: { capable: true, title: "Hotfoot", statusBarStyle: "black-translucent" }, formatDetection: { telephone: false },
  openGraph: { title: "Hotfoot, order food by spinning the table", description, images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "The Hotfoot app with a round table of dishes" }], type: "website" }, twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#db3412", viewportFit: "cover", width: "device-width", initialScale: 1 };
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const qr = QRCode.create(siteUrl, { errorCorrectionLevel: "M" }).modules, dots = Array.from({ length: qr.size * qr.size }, (_, i) => (qr.data[i] ? `M${i % qr.size} ${Math.floor(i / qr.size)}h1v1h-1z` : "")).join("");
  const beside = <aside aria-label="About Hotfoot" className="beside dark-focus fixed inset-0 overflow-hidden text-white">
    <span aria-hidden className="absolute top-1/2 -left-[46vh] size-[118vh] -translate-y-1/2 rounded-full bg-tomato" />
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src="/food/taco-trio.webp" alt="" width={720} height={720} loading="lazy" className="absolute -top-[19vh] -left-[7vh] size-[44vh] rounded-full shadow-[0_24px_40px_-6px_#5a0d0099]" />
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src="/food/salmon-bowl.webp" alt="" width={720} height={720} loading="lazy" className="absolute -bottom-[27vh] left-[3vh] size-[50vh] rounded-full shadow-[0_24px_40px_-6px_#5a0d0099]" />
    <div className="absolute top-1/2 left-[max(5vw,40px)] w-[min(46vw,560px)] -translate-y-1/2"><p className="flex items-center gap-4 text-[clamp(52px,6.2vw,92px)] leading-none font-extrabold tracking-[-.045em]"><Mark size={58} />Hotfoot</p><p className="mt-5 max-w-[430px] text-balance text-[clamp(20px,1.9vw,27px)] leading-snug font-semibold">Order food by spinning the table. Try it here in the phone.</p><div className="mt-8 flex items-center gap-5"><svg viewBox={`-2 -2 ${qr.size + 4} ${qr.size + 4}`} className="size-32 flex-none rounded-2xl bg-white" role="img" aria-label="QR code that opens Hotfoot on your phone"><path d={dots} fill="#2a1024" /></svg><div className="max-w-[250px]"><p className="text-[22px] leading-tight font-bold text-balance">Scan to open it on your phone</p><p className="mt-1.5 text-[16px] leading-snug text-balance">Point your phone’s camera at the code, then tap the link that appears.</p></div></div></div>
    <p className="absolute right-[calc(max(9vw,60px)+420px)] bottom-6 text-right text-[14px] max-[1200px]:hidden">A concept project by <a href="https://oderindestephen.com" className="font-semibold underline">Oderinde Stephen</a></p></aside>;
  return <html lang="en-GB" className={gabarito.variable} suppressHydrationWarning><body className="font-sans antialiased"><Shell beside={beside}>{children}</Shell></body></html>;
}
