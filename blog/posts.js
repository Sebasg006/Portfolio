import fs from "node:fs";
import path from "node:path";
import { marked } from "marked";

export const POSTS_DIR = path.resolve("content/blog");
const PUBLIC_DIR = path.resolve("public");

// Marcas pendientes dentro del texto: [[Cuenta aquí tu experiencia]]
const PENDING = /\[\[([\s\S]+?)\]\]/g;

// Lee el bloque "clave: valor" que va entre --- al inicio del artículo
function parse(raw, file) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) throw new Error(`[blog] ${file}: falta el bloque --- del inicio`);
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const i = line.indexOf(":");
    if (i < 1) continue;
    data[line.slice(0, i).trim()] = line
      .slice(i + 1)
      .trim()
      .replace(/^(["'])(.*)\1$/, "$2");
  }
  return { data, body: match[2] };
}

function readPost(file) {
  const { data, body } = parse(fs.readFileSync(path.join(POSTS_DIR, file), "utf8"), file);
  const fail = (msg) => {
    throw new Error(`[blog] ${file}: ${msg}`);
  };

  for (const key of ["title", "description", "date"]) {
    if (!data[key]) fail(`falta "${key}"`);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date)) fail('"date" debe ser AAAA-MM-DD');
  for (const key of ["cover", "pin"]) {
    if (data[key] && !fs.existsSync(path.join(PUBLIC_DIR, data[key]))) {
      fail(`no existe la foto public${data[key]}`);
    }
  }

  // Solo se publica con "draft: false" escrito de forma explícita
  const draft = data.draft !== "false";
  if (!draft && body.match(PENDING)) fail("quedan notas [[...]] sin completar");
  if (!draft && !data.cover) fail('falta "cover": Pinterest necesita una foto');

  return {
    ...data,
    draft,
    slug: file.replace(/\.md$/, ""),
    updated: data.updated || data.date,
    minutes: Math.max(1, Math.round(body.split(/\s+/).length / 200)),
    html: marked
      .parse(body.replace(PENDING, '<mark class="pending">$1</mark>'))
      .replace(/<table>[\s\S]*?<\/table>/g, '<div class="table" tabindex="0">$&</div>'),
  };
}

export function getPosts({ drafts = false } = {}) {
  if (!fs.existsSync(POSTS_DIR)) return [];
  return fs
    .readdirSync(POSTS_DIR)
    .filter((f) => f.endsWith(".md"))
    .map(readPost)
    .filter((p) => drafts || !p.draft)
    .sort((a, b) => b.date.localeCompare(a.date));
}
