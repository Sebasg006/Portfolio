import { getPosts, POSTS_DIR } from "./posts.js";
import { renderIndex, renderPost, renderSitemap } from "./templates.js";

// Convierte content/blog/*.md en páginas HTML estáticas dentro de /blog.
// Los borradores se ven con "npm run dev", pero nunca entran al build.
export default function blog() {
  return {
    name: "blog",

    // El menú del portafolio muestra "blog" solo si hay algo que leer
    config(_, { command }) {
      const hasBlog = getPosts({ drafts: command === "serve" }).length > 0;
      return { define: { "import.meta.env.HAS_BLOG": JSON.stringify(hasBlog) } };
    },

    configureServer(server) {
      server.watcher.add(POSTS_DIR);
      server.watcher.on("all", (_, file) => {
        if (file.startsWith(POSTS_DIR)) server.ws.send({ type: "full-reload" });
      });

      server.middlewares.use(async (req, res, next) => {
        const match = req.url.split("?")[0].match(/^\/blog(?:\/([a-z0-9-]+))?\/?$/);
        if (!match) return next();
        try {
          const posts = getPosts({ drafts: true });
          const post = posts.find((p) => p.slug === match[1]);
          if (match[1] && !post) return next();
          const html = post ? renderPost(post) : renderIndex(posts);
          res.setHeader("Content-Type", "text/html; charset=utf-8");
          res.end(await server.transformIndexHtml(req.url, html));
        } catch (error) {
          next(error);
        }
      });
    },

    generateBundle() {
      const posts = getPosts();
      const emit = (fileName, source) => this.emitFile({ type: "asset", fileName, source });
      emit("sitemap.xml", renderSitemap(posts));
      if (!posts.length) return;
      emit("blog/index.html", renderIndex(posts));
      for (const post of posts) emit(`blog/${post.slug}/index.html`, renderPost(post));
    },
  };
}
