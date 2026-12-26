import vercel from "../../vercel.json";

/**
 * Paths que vercel.json redirige (solo fuentes exactas, sin parámetros).
 *
 * Un artículo retirado sigue con `active = true` en blog_posts mientras nadie lo
 * despublique en el admin, pero su URL ya responde 301. Si se lista en el
 * sitemap o en el blog, Google lo cuenta como "Página con redirección" y gasta
 * rastreo en él. Este set saca esas URLs del sitemap, del prerender y del
 * listado del blog sin tocar la base.
 */
export const REDIRECTED_PATHS: ReadonlySet<string> = new Set(
  (vercel.redirects as { source: string }[])
    .map((r) => r.source)
    .filter((source) => !source.includes(":") && !source.includes("(")),
);

export const isRedirectedPath = (path: string) => REDIRECTED_PATHS.has(path.replace(/\/$/, "") || "/");

const REDIRECT_TARGETS: ReadonlyMap<string, string> = new Map(
  (vercel.redirects as { source: string; destination: string }[])
    .filter((r) => !r.source.includes(":") && !r.source.includes("("))
    .map((r) => [r.source, r.destination]),
);

/** Destino del 301 exacto de un path, o undefined si no redirige. */
export const redirectTarget = (path: string) => REDIRECT_TARGETS.get(path.replace(/\/$/, "") || "/");
