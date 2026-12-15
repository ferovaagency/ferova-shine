export type SeoEditorialItem = {
  slug: string;
  title: string;
  excerpt: string;
  category: "Technical SEO" | "Ecommerce SEO" | "SEO for Agencies" | "AI Search" | "SEO Migrations";
  /** Título y extracto en inglés. Los artículos existen en /en/blog/<slug>. */
  titleEn: string;
  excerptEn: string;
  readTime: string;
};

export const SEO_EDITORIAL: SeoEditorialItem[] = [
  { slug: "como-encontrar-palabras-clave-ecommerce", title: "Cómo encontrar palabras clave para ecommerce", excerpt: "Un proceso para investigar demanda y convertirla en categorías, páginas de producto y contenido útil.", titleEn: "How to find keywords for ecommerce", excerptEn: "A process for researching demand and turning it into categories, product pages and useful content.", category: "Ecommerce SEO", readTime: "9 min" },
  { slug: "seo-para-tiendas-online", title: "SEO para tiendas online: prioridades reales", excerpt: "Los componentes técnicos y comerciales que conviene ordenar antes de multiplicar tareas o contenidos.", titleEn: "SEO for online stores: the real priorities", excerptEn: "The technical and commercial pieces worth ordering before multiplying tasks or content.", category: "Technical SEO", readTime: "10 min" },
  { slug: "trafico-sin-ventas-tienda-diagnostico-solucion", title: "Por qué una tienda recibe tráfico pero no vende", excerpt: "Cómo distinguir un problema de intención, experiencia, oferta o medición antes de responsabilizar al canal orgánico.", titleEn: "Why a store gets traffic but no sales", excerptEn: "How to tell an intent, experience, offer or measurement problem apart before blaming the organic channel.", category: "Ecommerce SEO", readTime: "8 min" },
];

export const SEO_CATEGORIES = ["Todos", "Technical SEO", "Ecommerce SEO", "SEO for Agencies", "AI Search", "SEO Migrations"] as const;
