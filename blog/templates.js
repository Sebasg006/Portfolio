const SITE = "https://sebasg.com";
const AUTHOR = "Sebastián Giraldo";
const BLOG_TITLE = "Running en Medellín";
const BLOG_DESCRIPTION =
  "Rutas, ritmos y cafés para correr en Medellín, contados por Sebastián Giraldo.";

const esc = (s = "") =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const formatDate = (date) =>
  new Intl.DateTimeFormat("es-CO", { dateStyle: "long", timeZone: "UTC" }).format(new Date(date));

const postUrl = (post) => `${SITE}/blog/${post.slug}/`;

function layout({ title, description, url, image, imageAlt, type = "website", head = "", noindex, body }) {
  return `<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}" />
    <meta name="theme-color" content="#0a0a0a" />
    ${noindex ? '<meta name="robots" content="noindex" />' : ""}
    <link rel="canonical" href="${url}" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&display=swap" />
    <link rel="stylesheet" href="/blog/blog.css" />
    <meta property="og:type" content="${type}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:site_name" content="${AUTHOR}" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:image" content="${image}" />
    <meta property="og:image:alt" content="${esc(imageAlt)}" />
    <meta property="og:locale" content="es_CO" />
    <meta name="twitter:card" content="summary_large_image" />
    ${head}
  </head>
  <body>
    <a href="#main" class="skip-link">Ir al contenido</a>
    <header class="bar">
      <a href="/" class="home"><span aria-hidden="true">~/</span>sebastian</a>
      <a href="/blog/">blog</a>
    </header>
    <main id="main">
${body}
    </main>
    <footer class="bar">
      <p>© ${new Date().getFullYear()} ${AUTHOR}</p>
      <a href="https://www.pinterest.com/sbx1906/" rel="me noopener">pinterest</a>
    </footer>
  </body>
</html>
`;
}

export function renderPost(post) {
  const url = postUrl(post);
  // Pinterest prefiere fotos verticales 2:3; si no hay "pin" se usa la portada
  const pin = post.pin || post.cover;
  const image = SITE + (pin || "/og.png");
  const alt = post.coverAlt || post.title;
  const save = `https://www.pinterest.com/pin/create/button/?${new URLSearchParams({
    url,
    media: image,
    description: post.description,
  })}`;

  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    image,
    datePublished: post.date,
    dateModified: post.updated,
    inLanguage: "es-CO",
    mainEntityOfPage: url,
    author: { "@type": "Person", name: AUTHOR, url: `${SITE}/` },
  }).replace(/</g, "\\u003c");

  return layout({
    title: post.title,
    description: post.description,
    url,
    image,
    imageAlt: alt,
    type: "article",
    noindex: post.draft,
    head: `<meta property="article:published_time" content="${post.date}" />
    <meta property="article:modified_time" content="${post.updated}" />
    <meta property="article:author" content="${AUTHOR}" />
    <script type="application/ld+json">${jsonLd}</script>`,
    body: `      <article>
        ${post.draft ? '<p class="draft">Borrador: solo se ve en tu computador</p>' : ""}
        <h1>${esc(post.title)}</h1>
        <p class="lead">${esc(post.description)}</p>
        <p class="meta"><time datetime="${post.date}">${formatDate(post.date)}</time> · ${post.minutes} min de lectura</p>
        ${
          post.cover
            ? `<figure><img src="${esc(post.cover)}" alt="${esc(alt)}" fetchpriority="high" /></figure>
        <p><a class="save" href="${esc(save)}" target="_blank" rel="noopener">Guardar en Pinterest</a></p>`
            : '<div class="no-cover">Aquí va tu foto de portada</div>'
        }
        <div class="prose">
${post.html}
        </div>
      </article>`,
  });
}

export function renderIndex(posts) {
  const cover = posts.find((p) => p.cover)?.cover;
  return layout({
    title: `${BLOG_TITLE} · ${AUTHOR}`,
    description: BLOG_DESCRIPTION,
    url: `${SITE}/blog/`,
    image: SITE + (cover || "/og.png"),
    imageAlt: BLOG_TITLE,
    noindex: posts.length === 0,
    body: `      <h1>${BLOG_TITLE}</h1>
      <p class="lead">${BLOG_DESCRIPTION}</p>
      <ul class="posts">
${posts
  .map(
    (p) => `        <li>
          <a href="/blog/${p.slug}/">
            ${p.cover ? `<img src="${esc(p.cover)}" alt="" loading="lazy" />` : ""}
            <h2>${esc(p.title)}</h2>
            <p>${esc(p.description)}</p>
            <p class="meta">${p.draft ? "Borrador · " : ""}${formatDate(p.date)}</p>
          </a>
        </li>`
  )
  .join("\n")}
      </ul>`,
  });
}

export function renderSitemap(posts) {
  const urls = [
    { loc: `${SITE}/`, lastmod: "2026-10-25" },
    ...(posts.length
      ? [{ loc: `${SITE}/blog/`, lastmod: posts.map((p) => p.updated).sort().at(-1) }]
      : []),
    ...posts.map((p) => ({ loc: postUrl(p), lastmod: p.updated })),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map((u) => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n  </url>`)
  .join("\n")}
</urlset>
`;
}
