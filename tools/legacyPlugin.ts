import { cpSync, existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join, normalize, resolve, sep } from "node:path";
import type { Plugin } from "vite";

const SLUG = /^[A-Za-z0-9_-]{1,64}$/;
const NOINDEX = '<meta name="robots" content="noindex, nofollow" />';
const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
};

/** Adds a noindex tag so search engines do not list the hidden page. */
const withNoIndex = (html: string) => html.replace("<head>", `<head>\n    ${NOINDEX}`);

/**
 * Serves the 2021 app from `legacy/` at `/<slug>/`: from the dev server
 * during `pnpm dev`, and copied into `dist/<slug>/` by `pnpm build`.
 *
 * The slug comes from the LEGACY_PATH environment variable. With no slug
 * the legacy app is not served or built at all. The slug is never bundled
 * into client code (it has no VITE_ prefix), but anyone who learns the
 * URL can open it: this hides the page, it does not protect it.
 */
export function legacyPlugin(rawSlug: string | undefined, legacyDir = "legacy"): Plugin {
  const slug = (rawSlug ?? "").trim();
  if (slug && !SLUG.test(slug)) {
    throw new Error(
      "LEGACY_PATH may only use letters, digits, '-' and '_' (at most 64 characters)",
    );
  }
  let source = resolve(legacyDir);
  let outDir = resolve("dist");

  return {
    name: "legacy-app",

    configResolved(config) {
      source = resolve(config.root, legacyDir);
      outDir = resolve(config.root, config.build.outDir);
    },

    configureServer(server) {
      if (!slug) return;
      server.middlewares.use(`/${slug}`, (req, res, next) => {
        const urlPath = decodeURIComponent((req.url ?? "/").split("?")[0]);
        // Relative links in the legacy page need the trailing slash.
        // connect strips the mount path from req.url and keeps the full path in originalUrl.
        const fullPath = ((req as { originalUrl?: string }).originalUrl ?? "").split("?")[0];
        if (urlPath === "/" && !fullPath.endsWith("/")) {
          res.statusCode = 301;
          res.setHeader("Location", `/${slug}/`);
          res.end();
          return;
        }
        const file = normalize(
          join(source, urlPath.endsWith("/") ? `${urlPath}index.html` : urlPath),
        );
        // Refuse anything outside legacy/ (e.g. /slug/../package.json).
        if (!file.startsWith(source + sep) || !existsSync(file) || !statSync(file).isFile()) {
          next();
          return;
        }
        const type = MIME[extname(file)];
        if (!type) {
          next();
          return;
        }
        res.setHeader("Content-Type", type);
        const body = readFileSync(file);
        res.end(extname(file) === ".html" ? withNoIndex(body.toString("utf8")) : body);
      });
    },

    writeBundle() {
      if (!slug) return;
      const target = join(outDir, slug);
      cpSync(source, target, {
        recursive: true,
        filter: (path) => !path.endsWith("README.md"),
      });
      const index = join(target, "index.html");
      writeFileSync(index, withNoIndex(readFileSync(index, "utf8")));
    },
  };
}
