/**
 * Ediciones del newsletter de seoparaecommerce.co. Viven en el repo (texto
 * aprobado, sin base de datos) para que /newsletter/:slug se prerenderice con su
 * contenido y su schema Article. Para sumar una edición: archivo .md en
 * src/content/newsletter/ (sin la línea H1, que va en `h1`) y una entrada aquí.
 */
export interface NewsletterEdition {
  slug: string;
  number: number;
  /** <title> */
  title: string;
  /** meta description */
  description: string;
  /** H1 visible */
  h1: string;
  /** ISO yyyy-mm-dd (datePublished) */
  date: string;
  /** Fecha visible */
  dateLabel: string;
  keyword: string;
}

export const NEWSLETTER_EDITIONS: NewsletterEdition[] = [
  {
    slug: "2026-12-16-seo-white-label-vacaciones",
    number: 1,
    title: "SEO white label en vacaciones: cuida a tus clientes",
    description:
      "SEO white label para agencias en vacaciones: qué dejar listo antes del 19 de diciembre para que los sitios de tus clientes no queden solos.",
    h1: "SEO white label en vacaciones: lo que dejo listo antes de apagar el computador",
    date: "2026-12-16",
    dateLabel: "16 de diciembre de 2026",
    keyword: "SEO white label",
  },
];

export const getNewsletterEdition = (slug: string | undefined) =>
  NEWSLETTER_EDITIONS.find((e) => e.slug === slug);
