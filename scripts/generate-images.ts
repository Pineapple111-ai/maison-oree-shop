/**
 * 자체 제작 샘플 이미지 생성기 (저작권 걱정 없는 일러스트).
 * 실행: pnpm images   (= pnpm dlx tsx scripts/generate-images.ts)
 * - 상품: public/images/p/{shape}-{color}-{a|b|c}.webp  (Mock 상품이 실제로 쓰는 조합만 생성)
 * - 배너/기획전/브랜드/카테고리/OG 이미지
 * 실제 운영 시에는 Supabase Storage 또는 Cloudflare R2 에 올린 촬영 이미지로 대체합니다.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { COLORS, mockProducts } from "../src/data/mock/products";

const OUT = path.join(process.cwd(), "public", "images");

/* 각 실루엣: viewBox 0 0 400 400 기준. body(채움) + detail(선) */
type Shape = { body: string[]; detail?: string[]; strokeOnly?: string[] };

const longSleeve = "M140 62 L175 52 Q200 72 225 52 L260 62 L300 90 L335 300 L302 306 L276 165 L276 345 L124 345 L124 165 L98 306 L65 300 L100 90 Z";
const shoeSole = "M46 300 L356 300 L356 314 Q200 322 46 314 Z";

const SHAPES: Record<string, Shape> = {
  tee: { body: ["M130 70 L170 58 Q200 84 230 58 L270 70 L342 122 L312 172 L280 152 L280 342 L120 342 L120 152 L88 172 L58 122 Z"], detail: ["M170 58 Q200 92 230 58", "M120 330 L280 330"] },
  shirt: { body: [longSleeve], detail: ["M175 52 L200 96 L225 52", "M200 96 L200 345", "M100 290 L135 290", "M300 290 L265 290"] },
  knit: { body: [longSleeve], detail: ["M172 54 Q200 82 228 54", "M124 325 L276 325", "M124 333 L276 333", "M68 285 L100 290", "M332 285 L300 290"] },
  sweat: { body: [longSleeve], detail: ["M172 54 Q200 82 228 54", "M124 322 L276 322", "M68 285 L100 290", "M332 285 L300 290", "M190 70 L200 86 L210 70"] },
  hoodie: { body: [longSleeve, "M158 78 Q150 22 200 18 Q250 22 242 78 Q200 102 158 78 Z"], detail: ["M145 255 L255 255 L268 318 L132 318 Z", "M190 96 L186 150", "M210 96 L214 150"] },
  cardigan: { body: [longSleeve], detail: ["M172 54 L200 170 L228 54", "M200 170 L200 345", "M207 200 a3 3 0 1 0 0.1 0", "M207 240 a3 3 0 1 0 0.1 0", "M207 280 a3 3 0 1 0 0.1 0", "M124 325 L276 325"] },
  blouse: { body: ["M142 62 L176 52 Q200 70 224 52 L258 62 L310 100 Q350 220 330 300 L296 306 Q300 220 276 170 L280 340 L120 340 L124 170 Q100 220 104 306 L70 300 Q50 220 90 100 Z"], detail: ["M184 60 L200 110 L216 60", "M200 110 L185 150", "M200 110 L215 150"] },
  jacket: { body: [longSleeve], detail: ["M175 52 L160 122 L200 182", "M225 52 L240 122 L200 182", "M200 182 L200 345", "M140 270 L180 270", "M220 270 L260 270", "M207 220 a4 4 0 1 0 0.1 0"] },
  coat: { body: ["M140 46 L175 38 L200 60 L225 38 L260 46 L296 76 L332 300 L299 306 L272 152 L286 382 L114 382 L128 152 L101 306 L68 300 L104 76 Z"], detail: ["M175 38 L158 112 L200 170", "M225 38 L242 112 L200 170", "M200 170 L200 382", "M128 220 L272 220", "M185 190 a4 4 0 1 0 0.1 0", "M215 190 a4 4 0 1 0 0.1 0"] },
  puffer: { body: ["M135 70 Q200 48 265 70 L312 96 L342 282 Q326 298 304 286 L280 172 L286 332 Q200 348 114 332 L120 172 L96 286 Q74 298 58 282 L88 96 Z"], detail: ["M120 120 Q200 132 280 120", "M120 170 Q200 182 280 170", "M120 220 Q200 232 280 220", "M118 270 Q200 282 282 270", "M200 62 L200 340"] },
  pants: { body: ["M128 40 L272 40 L288 370 L214 370 L200 142 L186 370 L112 370 Z"], detail: ["M128 62 L272 62", "M200 62 L200 142", "M150 62 L156 360", "M250 62 L244 360"] },
  jeans: { body: ["M128 40 L272 40 L288 370 L214 370 L200 142 L186 370 L112 370 Z"], detail: ["M128 62 L272 62", "M200 62 L200 142", "M140 70 Q160 110 184 70", "M260 70 Q240 110 216 70", "M114 350 L186 350", "M214 350 L286 350"] },
  shorts: { body: ["M124 110 L276 110 L296 292 L212 302 L200 192 L188 302 L104 292 Z"], detail: ["M124 130 L276 130", "M200 130 L200 192"] },
  track: { body: ["M128 40 L272 40 L288 370 L214 370 L200 142 L186 370 L112 370 Z"], detail: ["M128 62 L272 62", "M138 70 L124 360", "M146 70 L132 360", "M262 70 L276 360", "M254 70 L268 360"] },
  dress: { body: ["M168 40 L232 40 L246 122 Q230 140 236 162 L322 372 L78 372 L164 162 Q170 140 154 122 Z"], detail: ["M168 40 L172 20", "M232 40 L228 20", "M160 165 Q200 178 240 165"] },
  skirt: { body: ["M140 80 L260 80 L322 342 L78 342 Z"], detail: ["M140 100 L260 100", "M170 100 L140 342", "M200 100 L200 342", "M230 100 L260 342"] },
  tote: { body: ["M98 162 L302 162 L322 362 L78 362 Z"], strokeOnly: ["M148 162 Q148 64 200 64 Q252 64 252 162"], detail: ["M98 182 L302 182"] },
  shoulder: { body: ["M100 192 Q100 172 122 172 L278 172 Q300 172 300 192 L300 322 Q300 342 278 342 L122 342 Q100 342 100 322 Z"], strokeOnly: ["M112 176 Q200 30 288 176"], detail: ["M100 196 L300 196 L300 262 Q200 292 100 262 Z", "M200 274 a7 7 0 1 0 0.1 0"] },
  cross: { body: ["M130 210 Q130 196 144 196 L256 196 Q270 196 270 210 L270 318 Q270 332 256 332 L144 332 Q130 332 130 318 Z"], strokeOnly: ["M136 200 L60 40", "M264 200 L340 40"], detail: ["M130 222 L270 222 L270 270 Q200 290 130 270 Z"] },
  backpack: { body: ["M120 112 Q120 70 200 70 Q280 70 280 112 L292 350 Q292 366 276 366 L124 366 Q108 366 108 350 Z"], strokeOnly: ["M176 72 Q200 40 224 72"], detail: ["M140 240 L260 240 L264 340 L136 340 Z", "M140 262 L260 262", "M150 150 L250 150"] },
  clutch: { body: ["M68 150 L332 150 L332 302 L68 302 Z"], detail: ["M68 150 L200 236 L332 150", "M200 236 a6 6 0 1 0 0.1 0"] },
  briefcase: { body: ["M86 150 L314 150 L314 342 L86 342 Z"], strokeOnly: ["M168 150 L168 116 L232 116 L232 150"], detail: ["M86 200 L314 200", "M186 192 L214 192 L214 212 L186 212 Z"] },
  travel: { body: ["M58 202 Q58 160 100 160 L300 160 Q342 160 342 202 L342 322 Q342 342 322 342 L78 342 Q58 342 58 322 Z"], strokeOnly: ["M150 162 Q200 92 250 162"], detail: ["M70 190 L330 190", "M200 160 L200 342"] },
  handbag: { body: ["M108 182 L292 182 L316 352 L84 352 Z"], strokeOnly: ["M156 182 Q156 108 200 108 Q244 108 244 182"], detail: ["M108 182 L292 182 L300 250 Q200 272 100 250 Z", "M200 258 a7 7 0 1 0 0.1 0"] },
  mini: { body: ["M140 220 Q140 206 154 206 L246 206 Q260 206 260 220 L260 300 Q260 314 246 314 L154 314 Q140 314 140 300 Z"], strokeOnly: ["M146 210 Q200 70 254 210"], detail: ["M140 226 L260 226 L260 262 Q200 280 140 262 Z"] },
  bucket: { body: ["M128 150 Q200 132 272 150 L292 342 Q200 368 108 342 Z"], strokeOnly: ["M140 152 Q200 60 260 152"], detail: ["M130 172 Q200 156 270 172", "M200 160 L192 210", "M200 160 L210 212"] },
  sneaker: { body: ["M50 282 Q54 222 110 212 L170 192 Q200 186 230 206 L300 240 Q350 250 356 290 L356 304 L50 304 Z", shoeSole], detail: ["M150 205 L170 245", "M170 198 L190 240", "M190 194 L210 236", "M90 262 L330 262"] },
  loafer: { body: ["M52 292 Q62 240 122 236 L262 230 Q340 236 354 286 L354 304 L52 304 Z", shoeSole], detail: ["M150 236 Q190 262 250 232", "M180 250 L224 246"] },
  derby: { body: ["M52 290 Q60 236 120 230 L180 214 Q220 214 252 230 Q342 238 354 286 L354 304 L52 304 Z", shoeSole], detail: ["M170 220 L228 232", "M178 214 L196 236", "M196 214 L214 238", "M90 270 L330 270"] },
  boot: { body: ["M122 60 L232 60 L236 222 Q330 226 350 280 L350 304 L110 304 L120 222 Z", shoeSole], detail: ["M122 80 L232 80", "M180 60 L180 222"] },
  sandal: { body: [shoeSole, "M60 296 L350 296 L350 302 L60 302 Z"], strokeOnly: ["M110 296 Q170 230 230 296", "M190 296 Q240 236 300 296", "M300 296 Q320 250 340 296"] },
  slide: { body: [shoeSole, "M110 300 Q200 206 290 300 Z"], detail: ["M140 280 Q200 240 260 280"] },
  flat: { body: ["M58 296 Q80 258 142 254 Q200 282 260 254 Q340 256 350 294 L350 306 L58 306 Z", shoeSole], detail: ["M186 268 Q200 278 214 268"] },
  heel: { body: ["M56 308 Q66 252 118 246 Q190 262 296 206 L318 214 L318 236 L302 256 L302 362 L290 362 L282 264 Q210 300 150 312 L56 314 Z"], strokeOnly: ["M180 250 Q230 200 278 212"], detail: ["M60 300 Q160 296 270 254"] },
  pump: { body: ["M56 308 Q66 252 118 246 Q200 270 296 206 L318 214 L318 236 L302 256 L302 362 L290 362 L282 264 Q210 300 150 312 L56 314 Z"], detail: ["M60 300 Q160 296 270 254"] },
  wallet: { body: ["M88 140 L312 140 Q320 140 320 148 L320 284 Q320 292 312 292 L88 292 Q80 292 80 284 L80 148 Q80 140 88 140 Z"], detail: ["M80 176 L320 176", "M280 196 L320 196 L320 236 L280 236 Z"] },
  cardholder: { body: ["M118 160 L282 160 L282 274 L118 274 Z"], detail: ["M118 196 Q200 210 282 196", "M118 226 Q200 240 282 226"] },
  belt: { body: ["M24 184 L376 184 L376 216 L24 216 Z"], strokeOnly: ["M104 172 L150 172 L150 228 L104 228 Z"], detail: ["M200 200 a4 4 0 1 0 0.1 0", "M230 200 a4 4 0 1 0 0.1 0", "M260 200 a4 4 0 1 0 0.1 0"] },
  cap: { body: ["M100 242 Q100 122 200 116 Q300 122 300 242 Z", "M92 242 Q220 230 352 266 Q224 274 92 258 Z"], detail: ["M200 118 L200 242", "M150 132 Q140 190 150 242", "M250 132 Q260 190 250 242"] },
  glasses: { body: [], strokeOnly: ["M80 200 a55 55 0 1 0 110 0 a55 55 0 1 0 -110 0", "M210 200 a55 55 0 1 0 110 0 a55 55 0 1 0 -110 0", "M190 196 Q200 184 210 196", "M80 190 L40 176", "M320 190 L360 176"] },
  sunglasses: { body: ["M70 172 L188 172 Q192 234 150 248 L108 248 Q70 238 70 172 Z", "M212 172 L330 172 Q330 238 292 248 L250 248 Q208 234 212 172 Z"], strokeOnly: ["M188 180 Q200 168 212 180", "M70 176 L30 166", "M330 176 L370 166"] },
  scarf: { body: ["M120 40 L280 40 L300 352 L232 352 L222 162 L178 162 L168 352 L100 352 Z"], detail: ["M100 352 L100 372", "M120 352 L120 372", "M140 352 L140 372", "M160 352 L160 372", "M240 352 L240 372", "M260 352 L260 372", "M280 352 L280 372", "M298 352 L298 372"] },
  necklace: { body: ["M200 300 m-22 0 a22 22 0 1 0 44 0 a22 22 0 1 0 -44 0"], strokeOnly: ["M110 70 Q110 270 200 278 Q290 270 290 70"] },
  earring: { body: ["M140 132 a8 8 0 1 0 0.1 0", "M260 132 a8 8 0 1 0 0.1 0"], strokeOnly: ["M140 210 m-52 0 a52 52 0 1 0 104 0 a52 52 0 1 0 -104 0", "M260 210 m-52 0 a52 52 0 1 0 104 0 a52 52 0 1 0 -104 0"] },
  bracelet: { body: [], strokeOnly: ["M200 210 m-110 0 a110 70 0 1 0 220 0 a110 70 0 1 0 -220 0"] },
  ring: { body: ["M200 112 m-20 0 a20 20 0 1 0 40 0 a20 20 0 1 0 -40 0"], strokeOnly: ["M200 220 m-80 0 a80 80 0 1 0 160 0 a80 80 0 1 0 -160 0"] },
  watch: { body: ["M168 30 L232 30 L232 370 L168 370 Z", "M200 200 m-70 0 a70 70 0 1 0 140 0 a70 70 0 1 0 -140 0"], detail: ["M200 200 m-56 0 a56 56 0 1 0 112 0 a56 56 0 1 0 -112 0", "M200 200 L200 160", "M200 200 L230 212"] },
  keyring: { body: ["M150 210 L250 210 L262 350 L138 350 Z"], strokeOnly: ["M200 130 m-46 0 a46 46 0 1 0 92 0 a46 46 0 1 0 -92 0", "M200 176 L200 210"] },
  hairclip: { body: ["M90 200 Q90 150 140 150 L260 150 Q310 150 310 200 Q310 230 280 230 L120 230 Q90 230 90 200 Z"], detail: ["M130 230 L120 290", "M170 230 L165 300", "M230 230 L235 300", "M270 230 L280 290"] },
};

const BG = { a: "#F3EFE7", b: "#E8E3DA", c: "#F6F3ED" } as const;

function hexToRgb(h: string) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function luminance(h: string) {
  const [r, g, b] = hexToRgb(h);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}
function shade(h: string, amt: number) {
  const [r, g, b] = hexToRgb(h).map((c) => Math.max(0, Math.min(255, Math.round(c + amt * 255))));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

function shapeSvg(shape: Shape, fill: string, transform: string) {
  const light = luminance(fill) > 0.7;
  const stroke = light ? "#A39C90" : shade(fill, -0.12);
  const detailStroke = light ? "#B7B0A4" : shade(fill, luminance(fill) < 0.25 ? 0.14 : -0.18);
  return `<g transform="${transform}" stroke-linejoin="round" stroke-linecap="round">
    ${shape.body.map((d) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`).join("")}
    ${(shape.strokeOnly ?? []).map((d) => `<path d="${d}" fill="none" stroke="${fill}" stroke-width="12"/><path d="${d}" fill="none" stroke="${stroke}" stroke-width="1.5" opacity=".5"/>`).join("")}
    ${(shape.detail ?? []).map((d) => `<path d="${d}" fill="none" stroke="${detailStroke}" stroke-width="2.2"/>`).join("")}
  </g>`;
}

function productSvg(shapeKey: string, colorKey: string, view: "a" | "b" | "c") {
  const shape = SHAPES[shapeKey];
  const fill = COLORS[colorKey].swatch;
  const W = 800, H = 1000;
  let transform = "translate(120 220) scale(1.4)";
  if (view === "b") transform = "translate(150 260) rotate(-6 200 200) scale(1.25)";
  if (view === "c") transform = "translate(-260 -180) scale(2.6)";
  const shadow = view === "c" ? "" : `<ellipse cx="400" cy="${view === "a" ? 790 : 780}" rx="230" ry="16" fill="#000" opacity=".05"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <rect width="100%" height="100%" fill="${BG[view]}"/>${shadow}${shapeSvg(shape, fill, transform)}</svg>`;
}

async function writeWebp(svg: string, file: string, quality = 78) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  await sharp(Buffer.from(svg)).webp({ quality }).toFile(file);
}

/* ───────── 배너 / 편집 이미지 ───────── */
function compose(W: number, H: number, bg: string, items: { shape: string; color: string; x: number; y: number; s: number; r?: number }[], extra = "") {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="100%" height="100%" fill="${bg}"/>${extra}
  ${items.map((it) => shapeSvg(SHAPES[it.shape], COLORS[it.color].swatch, `translate(${it.x} ${it.y}) rotate(${it.r ?? 0} 200 200) scale(${it.s})`)).join("")}
  </svg>`;
}

async function main() {
  // 1) 상품 이미지
  const combos = new Set<string>();
  for (const { shape, colors } of mockProducts.imageKeys.values()) colors.forEach((c) => combos.add(`${shape}|${c}`));
  let n = 0;
  for (const combo of combos) {
    const [shape, color] = combo.split("|");
    if (!SHAPES[shape]) throw new Error(`Unknown shape ${shape}`);
    for (const v of ["a", "b", "c"] as const) {
      const file = path.join(OUT, "p", `${shape}-${color}-${v}.webp`);
      if (fs.existsSync(file)) continue;
      await writeWebp(productSvg(shape, color, v), file);
      n++;
    }
  }
  console.log(`products: ${combos.size} combos, ${n} files written`);

  // 2) 메인 배너 (PC 1920x900, 모바일 900x1200) — 텍스트는 HTML 로 올림
  const heroes = [
    { bg: "#2B2925", items: [{ shape: "coat", color: "camel", x: 1060, y: 40, s: 2.1 }, { shape: "scarf", color: "ivory", x: 1460, y: 220, s: 1.4, r: 8 }], mItems: [{ shape: "coat", color: "camel", x: 250, y: 60, s: 1.15 }] },
    { bg: "#EDE7DC", items: [{ shape: "handbag", color: "burgundy", x: 1000, y: 180, s: 1.7 }, { shape: "necklace", color: "gold", x: 1440, y: 260, s: 1.1 }, { shape: "cardholder", color: "black", x: 1380, y: 520, s: 0.9, r: -10 }], mItems: [{ shape: "handbag", color: "burgundy", x: 230, y: 60, s: 1.1 }] },
    { bg: "#3A3631", items: [{ shape: "tote", color: "brown", x: 980, y: 140, s: 1.8 }, { shape: "wallet", color: "black", x: 1420, y: 420, s: 1.1, r: -8 }, { shape: "belt", color: "camel", x: 1300, y: 140, s: 1.0, r: 18 }], mItems: [{ shape: "tote", color: "brown", x: 230, y: 40, s: 1.1 }] },
  ];
  for (const [i, h] of heroes.entries()) {
    await writeWebp(compose(1920, 900, h.bg, h.items), path.join(OUT, "banner", `hero-${i + 1}.webp`), 82);
    await writeWebp(compose(900, 1200, h.bg, h.mItems), path.join(OUT, "banner", `hero-${i + 1}-m.webp`), 82);
  }

  // 3) 시즌/기획전 커버 (4:5)
  const seasons = [
    { bg: "#D9D0C1", items: [{ shape: "knit", color: "charcoal", x: 120, y: 200, s: 1.9 }] },
    { bg: "#EFE9DE", items: [{ shape: "scarf", color: "burgundy", x: 120, y: 180, s: 1.6 }, { shape: "ring", color: "gold", x: 600, y: 900, s: 0.6 }] },
    { bg: "#CBBFAE", items: [{ shape: "briefcase", color: "brown", x: 120, y: 260, s: 1.9 }] },
  ];
  for (const [i, s] of seasons.entries()) await writeWebp(compose(1200, 1500, s.bg, s.items), path.join(OUT, "banner", `season-${i + 1}.webp`), 80);

  // 4) 브랜드 커버 (2:1, 톤만 다른 추상 패턴)
  const tones = ["#2E2B27", "#EAE4D9", "#4A4540", "#D8CEBF", "#1F1E1C", "#BFB4A3"];
  for (const [i, t] of tones.entries()) {
    const lines = Array.from({ length: 12 }, (_, k) => `<line x1="${k * 110}" y1="0" x2="${k * 110 - 300}" y2="600" stroke="${luminance(t) > 0.5 ? "#00000010" : "#FFFFFF10"}" stroke-width="1"/>`).join("");
    await writeWebp(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="600"><rect width="100%" height="100%" fill="${t}"/>${lines}</svg>`, path.join(OUT, "brand", `cover-${i + 1}.webp`), 80);
  }

  // 5) 카테고리 바로가기 (1:1)
  const cats: [string, string, string, string][] = [
    ["men", "jacket", "navy", "#E6E0D5"], ["women", "dress", "black", "#EDE7DD"], ["clothing", "knit", "beige", "#F0EBE2"],
    ["bags", "shoulder", "camel", "#E9E3D8"], ["shoes", "loafer", "black", "#EEE8DE"], ["accessories", "sunglasses", "black", "#E7E1D6"],
    ["new", "coat", "charcoal", "#ECE6DB"], ["sale", "tote", "burgundy", "#E9E2D6"],
  ];
  for (const [key, shape, color, bg] of cats) await writeWebp(compose(600, 600, bg, [{ shape, color, x: 60, y: 60, s: 1.2 }]), path.join(OUT, "cat", `${key}.webp`), 80);

  // 6) OG 기본 이미지 (1200x630, JPEG)
  const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="100%" height="100%" fill="#111111"/>
    <text x="600" y="320" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="88" letter-spacing="14" fill="#F7F4EE">MAISON ORÉE</text>
    <line x1="540" y1="370" x2="660" y2="370" stroke="#B49A6A" stroke-width="2"/>
    <text x="600" y="420" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="26" letter-spacing="6" fill="#B49A6A">CURATED LUXURY</text></svg>`;
  await sharp(Buffer.from(og)).jpeg({ quality: 85 }).toFile(path.join(OUT, "og-default.jpg"));
  console.log("banners / covers / og done");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
