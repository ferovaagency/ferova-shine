/**
 * Prerender SSG — usado por vite-prerender-plugin en build.
 * Renderiza cada ruta a HTML estático para GPTBot/ClaudeBot/PerplexityBot.
 */
import "./prerender-polyfills"; // ⚠️ DEBE ser el primer import.
import { renderToString } from "react-dom/server";
import { HelmetProvider } from "react-helmet-async";
import App from "./App";
import { fetchDynamicSlugs } from "./prerender-content";
import { getPrerenderPost, markPrerendering } from "./lib/prerender-store";
import { LOCAL_POSTS } from "./content/localPosts";
import { isRedirectedPath } from "./lib/redirected-paths";

markPrerendering();
import { decodeEntities } from "./lib/blog-i18n";
import "./index.css";

/**
 * react-helmet-async devuelve los nombres de atributo tal cual los declara React
 * (`hrefLang`, `httpEquiv`…). El HTML sigue siendo válido —los atributos no
 * distinguen mayúsculas— pero cualquier auditoría que busque `hreflang=` en el
 * fuente no encuentra nada, y así se reportó "cero hreflang" en producción.
 * Se normalizan al nombre HTML real.
 */
const HTML_ATTR: Record<string, string> = {
  hrefLang: "hreflang",
  httpEquiv: "http-equiv",
  charSet: "charset",
  itemProp: "itemprop",
};
const htmlAttr = (name: string) => HTML_ATTR[name] ?? name;

type HelmetOut = {
  title?: { toString(): string };
  meta?: { toString(): string };
  link?: { toString(): string };
  script?: { toString(): string };
};

/** /blog/:slug y /en/blog/:slug — las únicas rutas de artículo que existen. */
const BLOG_POST_URL = /^\/(?:(en)\/)?blog\/([^/]+)$/;

/** Rutas con contenido dinámico: solo existen si hay fila en la base. */
const DYNAMIC_PATH = /^\/(?:(?:en|pt)\/)?(?:blog|casos-de-exito|case-studies|casos-de-sucesso|newsletter)\/[^/]+$/;

export async function prerender(data: { url: string }) {
  const helmetContext: Record<string, unknown> = {};

  // Aviso (no error) cuando se va a prerenderizar un artículo sin datos cargados:
  // el HTML saldría con el <title> de la home y sin <h1>. Pasa con slugs que
  // están en el listado editorial estático pero no tienen fila en blog_posts.
  const postMatch = BLOG_POST_URL.exec(data.url);
  if (postMatch && !getPrerenderPost(postMatch[1] ?? "es", postMatch[2]) && !LOCAL_POSTS[postMatch[2]]) {
    console.warn(
      `[prerender] ${data.url}: sin datos de blog_posts. El HTML saldrá sin título ni H1 propios.`,
    );
  }

  const html = renderToString(
    <HelmetProvider context={helmetContext as never}>
      <App url={data.url} />
    </HelmetProvider>,
  );

  const helmet = (helmetContext as { helmet?: HelmetOut }).helmet;
  // El texto se lee del HTML que emite helmet (ya escapado) y el plugin lo vuelve
  // a escapar al escribirlo (serializeElement → enc). Sin desescapar aquí, un
  // título con "&" acaba como "&amp;amp;" en el <title>.
  const titleMatch = helmet?.title?.toString().match(/<title[^>]*>([^<]*)<\/title>/);
  const title = titleMatch?.[1] ? decodeEntities(titleMatch[1]) : undefined;

  // Extraer descripción, canonical y og:* del helmet como elementos individuales.
  const rawHead = (helmet?.meta?.toString() ?? "") + (helmet?.link?.toString() ?? "");
  const elements = new Set<{ type: string; props: Record<string, string> }>();
  const tagRegex = /<(meta|link|script)\s+([^>]*?)\/?>/g;
  let m: RegExpExecArray | null;
  while ((m = tagRegex.exec(rawHead)) !== null) {
    const [, type, attrStr] = m;
    const props: Record<string, string> = {};
    const attrRegex = /(\w[\w-]*)="([^"]*)"/g;
    let a: RegExpExecArray | null;
    while ((a = attrRegex.exec(attrStr)) !== null) props[htmlAttr(a[1])] = decodeEntities(a[2]);
    if (Object.keys(props).length) elements.add({ type, props });
  }

  // JSON-LD por página (Person, FAQPage, Service, BreadcrumbList…). Antes solo
  // se copiaban meta y link, así que todos los datos estructurados que declara
  // cada página quedaban fuera del HTML estático: Google y los bots de IA sin
  // JavaScript solo veían los bloques genéricos de index.html. El contenido va
  // como `children` y el plugin lo escribe sin escapar dentro de <script>.
  const rawScripts = helmet?.script?.toString() ?? "";
  const scriptRegex = /<script\s*([^>]*)>([\s\S]*?)<\/script>/g;
  let sm: RegExpExecArray | null;
  while ((sm = scriptRegex.exec(rawScripts)) !== null) {
    const [, attrStr, body] = sm;
    const props: Record<string, string> = {};
    const attrRegex = /(\w[\w-]*)="([^"]*)"/g;
    let a: RegExpExecArray | null;
    while ((a = attrRegex.exec(attrStr)) !== null) props[htmlAttr(a[1])] = decodeEntities(a[2]);
    if (props.type !== "application/ld+json" || !body.trim()) continue;
    elements.add({ type: "script", props: { ...props, children: body.replace(/<\/(script)/gi, "<\\/$1") } });
  }

  // Enlaces internos descubiertos en el HTML. Es un extra: si el parser falla,
  // el build puede seguir con el registro de rutas.
  let links: Set<string> | undefined;
  try {
    const { parseLinks } = await import("vite-prerender-plugin/parse");
    const internal = parseLinks(html).filter((h) => h.startsWith("/") && !h.startsWith("//"));
    links = new Set(internal);
  } catch (err) {
    console.warn("[prerender] parseLinks no disponible:", (err as Error).message);
  }

  // Rutas dinámicas (blog, casos, newsletter). ⚠️ FUERA del try de arriba a
  // propósito: si esto falla, el build TIENE que caerse. Antes quedaba dentro y
  // el catch se comía el error, así que un fallo de Supabase producía un sitio
  // completo sin artículos y con exit code 0.
  const dynamic = await fetchDynamicSlugs();
  const validDynamic = new Set<string>(dynamic);
  Object.keys(LOCAL_POSTS).forEach((s) => validDynamic.add(`/blog/${s}`));
  if (data.url === "/") {
    links = links ?? new Set<string>();
    validDynamic.forEach((r) => links!.add(r));
  }

  // Soft 404: el plugin prerenderiza TODO enlace interno que encuentra, así que
  // un enlace a un slug que no existe (artículo retirado, borrador) acababa
  // como un HTML con 200. Solo se siguen los enlaces que son páginas reales:
  // las rutas dinámicas deben estar en blog_posts / casos / ediciones, y las
  // rutas que vercel.json ya redirige no se prerenderizan.
  if (links) {
    links = new Set(
      [...links].filter((href) => {
        const path = href.split(/[?#]/)[0];
        if (isRedirectedPath(path)) return false;
        if (DYNAMIC_PATH.test(path)) return validDynamic.has(path);
        return true;
      }),
    );
  }

  const lang = data.url.startsWith("/en") ? "en" : data.url.startsWith("/pt") ? "pt" : "es";

  return {
    html,
    links,
    head: { lang, title, elements },
  };
}
