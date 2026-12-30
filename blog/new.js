// Crea un artículo nuevo en borrador: npm run blog:new "Mi título"
import fs from "node:fs";
import path from "node:path";
import { POSTS_DIR } from "./posts.js";

const title = process.argv.slice(2).join(" ").trim();
const slug = title
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, "-")
  .replace(/^-|-$/g, "");

if (!slug) {
  console.error('Escribe el título: npm run blog:new "Mi título"');
  process.exit(1);
}

const file = path.join(POSTS_DIR, `${slug}.md`);
const today = new Date().toLocaleDateString("en-CA"); // AAAA-MM-DD en hora local
fs.mkdirSync(POSTS_DIR, { recursive: true });
fs.writeFileSync(
  file,
  `---
title: ${title}
description: Resumen de una o dos frases. Sale en Google y en Pinterest.
date: ${today}
draft: true
cover:
coverAlt:
pin:
---

Escribe aquí.
`,
  { flag: "wx" } // no pisa un artículo que ya existe
);
console.log(`Listo: content/blog/${slug}.md`);
