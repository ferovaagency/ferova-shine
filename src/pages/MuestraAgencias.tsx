import { useId, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Download, Loader2 } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import { Input } from "@/components/ui/input";
import { CheckList, PageHero, Panel, Section, SectionHeading } from "@/components/fx/primitives";
import { SEO_HOURS_ES } from "@/content/seoSpecialties";
import { logLead } from "@/lib/adminInbox";
import { CampoTrampa, useSenalesFormulario } from "@/components/CampoTrampa";

/**
 * /recursos/paquete-muestra-agencias — recurso gratis "Paquete de muestra para
 * agencias" (SEO marca blanca). Cada envío queda en la bandeja del admin
 * (`admin_inbox`, source "tool", source_id "muestra-agencias"), visible en
 * /admin/leads con el filtro "Muestra agencias".
 *
 * Precios: se leen de SEO_HOURS_ES.pricing, la misma fuente que publica
 * /precios (redirige a /seo-por-horas). No escribir cifras a mano aquí.
 */

/** Enlace del PDF. Cuando Marketing lo entregue, pegar aquí la URL (o /descargas/...pdf en public/). */
export const MUESTRA_PDF_URL = "/descargas/paquete-muestra-seo-agencias.pdf";

export const MUESTRA_SOURCE_ID = "muestra-agencias";

const PATH = "/recursos/paquete-muestra-agencias";
const META_TITLE = "Paquete de muestra de SEO marca blanca para agencias";
const META_DESCRIPTION =
  "Recibe gratis el paquete de muestra de SEO marca blanca de Ferova: ejemplos de entregables técnicos que tu agencia puede revisar antes de revender SEO.";

const INCLUDES = [
  "Ejemplos reales de entregables técnicos, listos para llevar el logo de tu agencia.",
  "Cómo se ve una auditoría priorizada: hallazgo, impacto y corrección propuesta.",
  "El formato de reporte que tu equipo revisa antes de que llegue al cliente.",
  "Cómo se trabaja con Ferova en marca blanca, sin contratos largos ni cuota de entrada.",
];

const usd = (n: number) =>
  `USD ${n.toLocaleString("es-CO", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;

export default function MuestraAgencias() {
  const id = useId();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [agency, setAgency] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");

  const { trampa, leerSenales } = useSenalesFormulario();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || !agency.trim() || !consent) {
      setStatus("error");
      return;
    }
    setStatus("sending");
    await logLead({
      source: "tool",
      source_id: MUESTRA_SOURCE_ID,
      name: name.trim().slice(0, 120),
      email: cleanEmail.slice(0, 254),
      company: agency.trim().slice(0, 200),
      summary: "Descargó el paquete de muestra para agencias (SEO marca blanca)",
      payload: { fuente: MUESTRA_SOURCE_ID, pagina: PATH, consentimiento_datos: true, ...leerSenales() },
    });
    setStatus("done");
  };

  const pricing = SEO_HOURS_ES.pricing;
  const crumbs = [
    { name: "Recursos", path: "/recursos" },
    { name: "Paquete de muestra para agencias", path: PATH },
  ];
  const pageLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: META_TITLE,
    description: META_DESCRIPTION,
    inLanguage: "es",
    url: `https://seoparaecommerce.co${PATH}`,
    author: { "@type": "Person", name: "María Fernanda Calderón", jobTitle: "Fractional SEO" },
    publisher: { "@type": "Organization", name: "Ferova" },
  };

  return (
    <div className="fx-site min-h-screen">
      <SEO
        title={META_TITLE}
        description={META_DESCRIPTION}
        path={PATH}
        lang="es"
        jsonLd={[pageLd]}
        breadcrumbs={[{ name: "Inicio", path: "/" }, ...crumbs]}
      />
      <Header lang="es" />
      <main id="contenido-principal" className="pt-20">
        <PageHero
          eyebrow="Recurso gratis · Para agencias"
          title="Paquete de muestra de SEO marca blanca"
          intro="Antes de revender SEO técnico a tus clientes, revisa cómo se ve el trabajo que entregaría tu agencia bajo su propia marca."
          breadcrumbs={crumbs}
          lang="es"
        />

        <Section>
          <div className="grid items-start gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <div>
              <SectionHeading title="Qué trae el paquete" />
              <CheckList items={INCLUDES} className="mt-8" />
            </div>
            <div id="descargar" className="panel-card">
              <h2 className="text-2xl md:text-3xl">Recíbelo gratis</h2>
              {status === "done" ? (
                <div className="mt-6 grid gap-4" role="status" aria-live="polite">
                  <p className="leading-relaxed">Listo, {name.trim().split(" ")[0]}. Aquí tienes tu paquete de muestra.</p>
                  {MUESTRA_PDF_URL ? (
                    <a href={MUESTRA_PDF_URL} className="fx-btn w-fit" target="_blank" rel="noopener" download>
                      <Download aria-hidden="true" /> Descargar el PDF
                    </a>
                  ) : (
                    <p className="fx-muted leading-relaxed">
                      Estamos dando los últimos ajustes al PDF. Te lo enviamos a {email.trim()} hoy mismo.
                    </p>
                  )}
                  <p className="fx-muted text-sm">
                    ¿Quieres ver precios ya? <Link to="/seo-por-horas" className="fx-text-link underline underline-offset-2">Precios publicados</Link>.
                  </p>
                </div>
              ) : (
                <form onSubmit={(e) => void submit(e)} className="relative mt-6 grid gap-4" noValidate>
                  <CampoTrampa inputRef={trampa} />
                  <label className="block text-sm font-semibold" htmlFor={`${id}-name`}>
                    Nombre
                    <Input id={`${id}-name`} className="mt-2" autoComplete="name" required maxLength={120} value={name} onChange={(e) => setName(e.target.value)} />
                  </label>
                  <label className="block text-sm font-semibold" htmlFor={`${id}-email`}>
                    Correo
                    <Input id={`${id}-email`} className="mt-2" type="email" autoComplete="email" required maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} />
                  </label>
                  <label className="block text-sm font-semibold" htmlFor={`${id}-agency`}>
                    Agencia o sitio web
                    <Input id={`${id}-agency`} className="mt-2" autoComplete="organization" required maxLength={200} value={agency} onChange={(e) => setAgency(e.target.value)} />
                  </label>
                  <label className="flex items-start gap-3 text-sm leading-relaxed" htmlFor={`${id}-consent`}>
                    <input
                      id={`${id}-consent`}
                      type="checkbox"
                      required
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-1 h-5 w-5 shrink-0 accent-[#541014]"
                    />
                    <span>
                      Autorizo el tratamiento de mis datos para recibir el paquete y comunicaciones de Ferova, según la{" "}
                      <Link to="/privacidad" className="fx-text-link underline underline-offset-2">política de privacidad</Link>.
                    </span>
                  </label>
                  <div className="flex flex-wrap items-center gap-4">
                    <button type="submit" className="fx-btn" disabled={status === "sending"}>
                      {status === "sending" ? <Loader2 aria-hidden="true" className="animate-spin" /> : null}
                      Quiero el paquete
                    </button>
                    {status === "error" ? (
                      <p role="alert" className="text-sm text-[#b42318]">Revisa nombre, correo, agencia y la autorización de datos.</p>
                    ) : null}
                  </div>
                </form>
              )}
            </div>
          </div>
        </Section>

        <Section tone="surface">
          <SectionHeading title="Cuando quieras pasar de la muestra al trabajo" intro={pricing?.intro} />
          <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {(pricing?.plans ?? []).map((plan) => (
              <li key={plan.name}>
                <Panel className="h-full">
                  <h3 className="text-xl">{plan.name}</h3>
                  <p className="mt-3 text-2xl font-semibold">
                    {usd(plan.price)} <span className="fx-muted text-sm font-normal">{plan.unit}</span>
                  </p>
                  <p className="fx-muted mt-3 text-sm leading-relaxed">{plan.description}</p>
                </Panel>
              </li>
            ))}
          </ul>
          {pricing?.currencyNote ? <p className="fx-muted mt-6 text-sm">{pricing.currencyNote}</p> : null}
          <p className="mt-4">
            <Link to="/seo-por-horas" className="fx-text-link underline underline-offset-2">Ver todos los precios</Link>
          </p>
        </Section>
      </main>
      <Footer lang="es" />
    </div>
  );
}
