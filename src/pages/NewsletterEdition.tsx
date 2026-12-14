import { Link, useParams } from "react-router-dom";
import { type ReactNode } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import NotFound from "@/pages/NotFound";
import { getNewsletterEdition } from "@/content/newsletter-editions";
import { NEWSLETTER_BODIES } from "@/content/newsletter-bodies";

/**
 * /newsletter/:slug — una edición del newsletter de seoparaecommerce.co.
 * El texto vive en src/content (ver newsletter-editions.ts), así el HTML
 * prerenderizado trae el contenido y el schema Article.
 */
const ORIGIN = "https://seoparaecommerce.co";
const OG_IMAGE = `${ORIGIN}/brand/maria-fernanda-calderon-og.jpg`;
const AUTHOR = "María Fernanda Calderón";

/** Inline: solo enlaces [texto](url), que es lo único que usan las ediciones. */
function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(<a key={m.index} href={m[2]}>{m[1]}</a>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** Markdown mínimo: bloques separados por línea en blanco; "## " es H2. */
function renderBody(md: string) {
  return md
    .split(/\r?\n\s*\r?\n/)
    .map((b) => b.trim())
    .filter(Boolean)
    .map((b, i) =>
      b.startsWith("## ") ? <h2 key={i}>{b.slice(3)}</h2> : <p key={i}>{inline(b)}</p>,
    );
}

export default function NewsletterEdition() {
  const { slug } = useParams();
  const edition = getNewsletterEdition(slug);
  if (!edition) return <NotFound />;

  const path = `/newsletter/${edition.slug}`;
  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: edition.h1,
    description: edition.description,
    image: OG_IMAGE,
    inLanguage: "es",
    datePublished: edition.date,
    dateModified: edition.date,
    mainEntityOfPage: `${ORIGIN}${path}`,
    url: `${ORIGIN}${path}`,
    author: { "@type": "Person", name: AUTHOR, jobTitle: "Fractional SEO" },
    publisher: {
      "@type": "Organization",
      name: "SEO para eCommerce",
      url: ORIGIN,
      logo: { "@type": "ImageObject", url: `${ORIGIN}/favicon.png` },
    },
  };

  return (
    <div className="fx-site min-h-screen">
      <SEO
        title={edition.title}
        description={edition.description}
        path={path}
        type="article"
        image={OG_IMAGE}
        alternates={{ es: path }}
        jsonLd={[articleLd]}
        breadcrumbs={[
          { name: "Inicio", path: "/" },
          { name: "Newsletter", path: "/newsletter" },
          { name: edition.title, path },
        ]}
      />
      <Header lang="es" />
      <main id="contenido-principal" className="pt-28 pb-20">
        <article className="mx-auto max-w-2xl px-5">
          <p className="text-sm">
            <Link to="/newsletter" className="underline underline-offset-2">Newsletter</Link> · Edición {edition.number}
          </p>
          <h1 className="mt-4 text-3xl leading-tight md:text-4xl">{edition.h1}</h1>
          <p className="fx-muted mt-3 text-sm">
            <time dateTime={edition.date}>{edition.dateLabel}</time> · Por {AUTHOR}
          </p>
          <div className="prose-blog article-body mt-8">
            {renderBody(NEWSLETTER_BODIES[edition.slug] ?? "")}
          </div>
        </article>
      </main>
      <Footer lang="es" />
    </div>
  );
}
