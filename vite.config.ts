import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import fs from "fs";
import { componentTagger } from "lovable-tagger";
import { vitePrerenderPlugin } from "vite-prerender-plugin";
// Fuente única de rutas — el prerender ahora se deriva del registro central
// (src/config/routes.ts), no de una lista duplicada aquí. Añadir una página
// al registro la incluye automáticamente en el HTML estático.
import { PRERENDER_ROUTES } from "./src/config/routes";
import { validateRoutes } from "./scripts/validate-routes";
import { generateSitemap } from "./scripts/generate-sitemap";
import { generateLlms } from "./scripts/generate-llms";

// Polyfills SSR a nivel de proceso Node — el bundle prerender se importa
// dinámicamente vía `await import()` y comparte globalThis con este proceso.
// Se instalan aquí para garantizar que existan ANTES de que cualquier módulo
// (Supabase client, etc.) toque localStorage/window en tiempo de import.
{
  const memStore = new Map<string, string>();
  const stub = {
    getItem: (k: string) => memStore.get(k) ?? null,
    setItem: (k: string, v: string) => void memStore.set(k, String(v)),
    removeItem: (k: string) => void memStore.delete(k),
    clear: () => memStore.clear(),
    key: (i: number) => Array.from(memStore.keys())[i] ?? null,
    get length() { return memStore.size; },
  };
  const g = globalThis as unknown as Record<string, unknown>;
  // ⚠️ NO stubear `window` ni `document`: muchas libs (react-helmet-async,
  // framer-motion) usan `typeof window !== "undefined"` para decidir si
  // ejecutar código de DOM. Solo polyfilleamos lo estrictamente necesario
  // para que módulos como el cliente de Supabase (que accede a `localStorage`
  // sin guard alguno en tiempo de import) no lancen ReferenceError.
  if (typeof g.localStorage === "undefined") g.localStorage = stub;
  if (typeof g.sessionStorage === "undefined") g.sessionStorage = stub;
  // framer-motion / motion-dom llaman addEventListener sobre `window` en tiempo
  // de import. Node no expone estos métodos en globalThis; los apagamos con
  // no-ops para que el prerender no explote.
  if (typeof (g as { addEventListener?: unknown }).addEventListener === "undefined") {
    (g as { addEventListener: () => void }).addEventListener = () => {};
    (g as { removeEventListener: () => void }).removeEventListener = () => {};
  }
}

// Rutas estáticas que se prerenderizan a HTML — derivadas del registro central
// (src/config/routes.ts). Blog/casos/newsletter/ediciones se descubren
// dinámicamente vía `additionalPrerenderRoutes` (ver src/prerender.tsx).
const STATIC_ROUTES = PRERENDER_ROUTES;

// Prerender activo por defecto — ES ahora la fuente de HTML indexable para
// buscadores y crawlers de IA. Puede desactivarse temporalmente con `PRERENDER=0`.
const enablePrerender = process.env.PRERENDER !== "0";

/**
 * Plugin SEO de build — corre SOLO en `vite build` (no en dev):
 *  1) Valida el registro central de rutas (rompe el build si hay errores).
 *  2) Regenera public/sitemap.xml desde ese registro (+ contenido dinámico).
 *  3) Regenera public/llms.txt desde ese registro (rompe el build si una ruta
 *     indexable no tiene descripción o si una URL redirige).
 *
 * Se hace como plugin (y no como script `tsx` en el package.json) para NO
 * añadir dependencias: este repo usa bun.lockb y una dep nueva en package.json
 * que no esté en el lockfile puede romper el install en Vercel. vite.config ya
 * compila TS, así que importar los módulos de scripts/ no cuesta nada.
 */
function seoBuildPlugin(env: Record<string, string>): Plugin {
  return {
    name: "ferova-seo-build",
    apply: "build",
    async buildStart() {
      const { errors, warnings } = validateRoutes();
      warnings.forEach((w) => this.warn(w));
      if (errors.length) {
        this.error(
          `Registro de rutas inválido (src/config/routes.ts):\n - ${errors.join("\n - ")}`,
        );
      }
      const llms = generateLlms();
      if (llms.errors.length) {
        this.error(`llms.txt inválido:\n - ${llms.errors.join("\n - ")}`);
      }
      await generateSitemap({
        supabaseUrl: env.VITE_SUPABASE_URL,
        supabaseKey: env.VITE_SUPABASE_PUBLISHABLE_KEY,
      });
    },
  };
}

/**
 * Publica las reglas de Fera (/fera-reglas.md) desde CLAUDE.md.
 *
 * La parte entre FERA:BEGIN y FERA:END es la fuente única de las reglas
 * editoriales, de SEO y de GEO que aplica el generador de contenido
 * (supabase/functions/blog-article-generator). Se emite como archivo estático
 * en cada build y se sirve también en dev, así no hay una copia a mano.
 */
function feraRulesPlugin(): Plugin {
  const extract = () => {
    const text = fs.readFileSync(path.resolve(__dirname, "CLAUDE.md"), "utf8");
    const begin = text.indexOf("<!-- FERA:BEGIN -->");
    const end = text.indexOf("<!-- FERA:END -->");
    if (begin < 0 || end <= begin) throw new Error("CLAUDE.md no tiene el bloque FERA:BEGIN/FERA:END");
    return `${text.slice(begin + "<!-- FERA:BEGIN -->".length, end).trim()}\n`;
  };
  return {
    name: "ferova-fera-rules",
    configureServer(server) {
      server.middlewares.use("/fera-reglas.md", (_req, res) => {
        res.setHeader("content-type", "text/markdown; charset=utf-8");
        res.end(extract());
      });
    },
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "fera-reglas.md", source: extract() });
    },
  };
}

/**
 * El <noscript> de index.html está en español y se copia a todas las rutas
 * prerenderizadas. En /en se sustituye por su versión en inglés al terminar el
 * build (las páginas /en no deben servir un bloque en otro idioma).
 */
const NOSCRIPT_EN = `<noscript>
      <header>
        <a href="/en" aria-label="Ferova — Home">Ferova</a>
        <nav aria-label="Main navigation">
          <a href="/en/white-label-seo-for-agencies">White-label SEO for agencies</a>
          <a href="/en/case-studies">Case studies</a>
          <a href="/en/blog">Blog</a>
          <a href="/en/contact">Contact</a>
        </nav>
      </header>
      <main>
        <p><strong>Senior white-label SEO capacity for agencies</strong></p>
        <p>
          Technical SEO, migrations and ecommerce SEO delivered under the agency's brand or as a visible specialist.
        </p>
        <p>
          This site needs JavaScript for the full interactive experience. The main content is still available above.
        </p>
      </main>
    </noscript>`;

function noscriptEnPlugin(): Plugin {
  let outDir = "dist";
  return {
    name: "ferova-noscript-en",
    apply: "build",
    configResolved(c) {
      outDir = path.resolve(c.root, c.build.outDir);
    },
    closeBundle() {
      const dir = path.join(outDir, "en");
      if (!fs.existsSync(dir)) return;
      let n = 0;
      const walk = (d: string) => {
        for (const f of fs.readdirSync(d, { withFileTypes: true })) {
          const p = path.join(d, f.name);
          if (f.isDirectory()) walk(p);
          else if (f.name.endsWith(".html")) {
            const html = fs.readFileSync(p, "utf8");
            const next = html.replace(/<noscript>\s*<header>[\s\S]*?<\/noscript>/, NOSCRIPT_EN);
            if (next !== html) { fs.writeFileSync(p, next); n++; }
          }
        }
      };
      walk(dir);
      console.log(`[noscript-en] ${n} páginas /en con noscript en inglés.`);
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    server: {
      host: "::",
      port: 8080,
    },
    plugins: [
      react(),
      feraRulesPlugin(),
      mode === "development" && componentTagger(),
      mode !== "development" && seoBuildPlugin(env),
      mode !== "development" && enablePrerender && vitePrerenderPlugin({
        renderTarget: "#root",
        prerenderScript: path.resolve(__dirname, "./src/prerender.tsx"),
        additionalPrerenderRoutes: STATIC_ROUTES,
      }),
      mode !== "development" && noscriptEnPlugin(),
    ].filter(Boolean),
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});
