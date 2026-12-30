# Portfolio

Personal portfolio of Sebastián Giraldo, frontend developer in Medellín, Colombia.

Built with React, Vite, Tailwind CSS and Framer Motion, with scroll-driven animations.

## Run locally

```bash
npm install
npm run dev
```

## Deploy

```bash
npm run deploy
```

Builds the site and publishes it to GitHub Pages (`gh-pages` branch).

## Blog

Los artículos viven en `content/blog/*.md` y se publican como HTML estático en `/blog/<nombre-del-archivo>/`.

1. `npm run blog:new "Mi título"` crea un borrador.
2. `npm run dev` y abre <http://localhost:5173/blog/> para verlo mientras escribes.
3. Guarda las fotos en `public/blog/img/` y ponlas en `cover: /blog/img/foto.webp` (portada) y `pin:` (vertical 2:3 para Pinterest, opcional).
4. Cambia `draft: true` por `draft: false` y ejecuta `npm run deploy`.

Los borradores nunca se publican. El build falla si un artículo publicado no tiene portada o le quedan notas `[[pendientes]]`.
