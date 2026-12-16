/**
 * Slugs en inglés para las variantes /en de contenido cuya fila (o id) tiene
 * slug en español. La base NO se toca: la fila sigue con su slug español y aquí
 * se declara con qué slug se publica su versión inglesa.
 *
 * Cada entrada exige un 301 en vercel.json desde /en/.../<slug-es> hacia
 * /en/.../<slug-en> (lo comprueba scripts/validate-routes.ts).
 */
export const EN_BLOG_SLUGS: Readonly<Record<string, string>> = {
  "agencia-de-ecommerce-colombia": "colombia-ecommerce-agency",
  "aumentar-ventas-ecommerce-sin-publicidad": "increase-ecommerce-sales-without-ads",
  "chat-ia-ventas-automatizar-e-commerce": "ai-sales-chat-automate-ecommerce",
  "como-encontrar-palabras-clave-ecommerce": "how-to-find-ecommerce-keywords",
  "core-web-vitals-ecommerce-ventas-2025": "core-web-vitals-ecommerce-sales",
  "costo-sitio-web-profesional-colombia": "professional-website-cost-colombia",
  "divi-vs-elementor-tienda-online-wordpress": "divi-vs-elementor-wordpress-online-store",
  "ecommerce-agency-agencia-especializada-tiendas": "ecommerce-agency-specialized-online-stores",
  "intencion-busqueda-ecommerce-clientes-compran": "ecommerce-search-intent-buyers",
  "podcasts-seo-transcripciones-indexables-google": "podcast-seo-indexable-transcripts-google",
  "seo-para-ecommerce-guia-completa-2026": "ecommerce-seo-complete-guide-2026",
  "seo-para-tiendas-online": "seo-for-online-stores",
  "seo-tecnico-tiendas-online": "technical-seo-online-stores",
  "sitio-web-seo-integrado": "website-with-built-in-seo",
  "trafico-sin-ventas-tienda-diagnostico-solucion": "store-traffic-no-sales-diagnosis",
  "webapps-vs-wordpress-codigo-limpio-ventas": "web-apps-vs-wordpress-clean-code-sales",
};

export const EN_CASE_SLUGS: Readonly<Record<string, string>> = {
  "google-ads-arcos-desinfeccion": "google-ads-disinfection-arches",
  "ecommerce-cableado-estructurado": "structured-cabling-ecommerce",
  "ecommerce-mascotas": "pet-store-ecommerce",
  "cliente-tecnologia-migracion-web-app": "tech-client-web-app-migration",
};

const reverse = (m: Readonly<Record<string, string>>) =>
  Object.fromEntries(Object.entries(m).map(([es, en]) => [en, es])) as Record<string, string>;
const BLOG_FROM_EN = reverse(EN_BLOG_SLUGS);
const CASE_FROM_EN = reverse(EN_CASE_SLUGS);

/** Slug público de la variante inglesa de una fila de blog. */
export const enBlogSlug = (rowSlug: string) => EN_BLOG_SLUGS[rowSlug] ?? rowSlug;
/** Slug de la fila a partir del slug de la URL /en/blog/:slug. */
export const blogRowSlugFromEn = (urlSlug: string) => BLOG_FROM_EN[urlSlug] ?? urlSlug;
export const enCaseSlug = (id: string) => EN_CASE_SLUGS[id] ?? id;
export const caseIdFromEn = (urlSlug: string) => CASE_FROM_EN[urlSlug] ?? urlSlug;
