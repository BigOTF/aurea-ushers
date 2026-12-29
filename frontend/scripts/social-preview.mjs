import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const asset = (file, type) =>
  "data:" +
  type +
  ";base64," +
  readFileSync(resolve(root, file)).toString("base64");
const font = asset(
  "node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2",
  "font/woff2",
);
const photo = asset("public/staff/reception.webp", "image/webp");
const grain = asset("public/grain.png", "image/png");
const icon = readFileSync(resolve(root, "src/app/icon.svg"), "utf8").match(
  / d="([^"]+)"/,
)[1];
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "msedge",
});
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
  });
  await page.setContent(`<!doctype html><meta charset="UTF-8">
<style>
@font-face{font-family:Manrope;src:url(${font});font-weight:200 800}
body{margin:0;background:#090909;color:white;font:800 39px Manrope;letter-spacing:-.055em}
img{position:absolute;right:0;width:49%;height:100%;object-fit:cover;object-position:0% center;filter:grayscale(1);opacity:.77}
main{position:absolute;inset:0;padding:68px 76px;background:linear-gradient(90deg,#090909 51%,transparent 75%),linear-gradient(0deg,#09090990,transparent 56%)}
main:before{content:"";position:absolute;inset:0;background:url(${grain});mix-blend-mode:screen;opacity:.55;pointer-events:none}
header,h1{position:relative}header{display:flex;align-items:center;gap:16px}
h1{font-size:100px;line-height:1.04;letter-spacing:-.065em;margin:93px 0 0}
footer{position:absolute;bottom:65px;color:#ddd;font-size:28px;font-weight:500;letter-spacing:-.02em}
</style>
<img src="${photo}" alt="">
<main><header><svg width="58" viewBox="0 0 40 36" fill="white"><path d="${icon}"/></svg>Auréa Ushers</header>
<h1>Event staffing<br>in Lagos.</h1><footer>Grace in Every Detail.</footer></main>`);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await document.images[0].decode();
  });
  await page.screenshot({
    path: resolve(root, "public/aurea-ushers-social.jpg"),
    quality: 94,
  });
} finally {
  await browser.close();
}
