// Fetches the photographs listed in src/data/photos.json from Unsplash and cuts them to size.   npm run photos
// `plate` is the middle and radius of a dish seen from above, as parts of the picture: those are cut out as round plates.
import { mkdir, readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import sharp from "sharp";
const root = new URL("..", import.meta.url).pathname, out = root + "public/food/", list = JSON.parse(await readFile(root + "src/data/photos.json", "utf8")), again = process.argv.slice(2);
await mkdir(out, { recursive: true });
const read = async (id, q) => { const r = await fetch(`https://images.unsplash.com/${id}?fm=jpg&q=88&${q}`); if (!r.ok) throw new Error(`${id}: ${r.status}`); return Buffer.from(await r.arrayBuffer()); };
async function get({ file, id, plate, face }) {
  if (existsSync(`${out}${file}-s.webp`) && !again.includes(file) && !again.includes("all")) return;
  if (face) return sharp(await read(id, "w=240&h=240&fit=facearea&facepad=2.6&crop=faces")).resize(200, 200).webp({ quality: 80 }).toFile(`${out}${file}-s.webp`);
  if (plate) {
    const [x, y, r] = plate, photo = sharp(await read(id, `w=${Math.min(2400, Math.round(720 / (2 * r)))}`)), { width: w, height: h } = await photo.metadata();
    const left = Math.max(0, Math.round((x - r) * w)), top = Math.max(0, Math.round(y * h - r * w)), size = Math.min(Math.round(2 * r * w), w - left, h - top);
    const square = await photo.extract({ left, top, width: size, height: size }).resize(720, 720).png().toBuffer();
    const round = await sharp(square).composite([{ input: Buffer.from('<svg width="720" height="720"><circle cx="360" cy="360" r="357"/></svg>'), blend: "dest-in" }]).png().toBuffer();
    for (const [n, s] of [["", 720], ["-m", 440], ["-s", 200]]) await sharp(round).resize(s, s).webp({ quality: 76, alphaQuality: 80 }).toFile(`${out}${file}${n}.webp`);
    return;
  }
  const place = file.startsWith("place-"), photo = await read(id, `w=1000&h=${place ? 720 : 900}&fit=crop&crop=entropy`);
  await sharp(photo).resize(860, place ? 620 : 774).webp({ quality: 72 }).toFile(`${out}${file}.webp`);
  await sharp(photo).resize(place ? 520 : 200, place ? 330 : 200).webp({ quality: 74 }).toFile(`${out}${file}-s.webp`);
}
const jobs = [...list]; await Promise.all(Array.from({ length: 8 }, async () => { for (let j; (j = jobs.shift()); ) await get(j).catch((e) => { console.error(j.file, String(e)); process.exitCode = 1; }); }));
console.log(`${list.length} photographs ready`);
