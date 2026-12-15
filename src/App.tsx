import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { StaticRouter } from "react-router-dom/server";
import ExitIntentPopup from "@/components/ui/exit-intent-popup";
import { lazy, Suspense } from "react";
// Lazy: react-markdown (dependencia transitiva) toca `document` en tiempo de
// import, lo que romperia el SSG.
const AiAdvisorChat = lazy(() => import("@/components/ui/ai-advisor-chat"));
// Panel de administración bajo demanda: no se prerenderiza ni lo ve nadie fuera
// del equipo, así que no tiene por qué ir en el JavaScript inicial del sitio.
const AdminGuard = lazy(() => import("./components/admin/AdminGuard"));
const AdminBlogList = lazy(() => import("./pages/admin/AdminBlogList"));
const AdminBlogEditor = lazy(() => import("./pages/admin/AdminBlogEditor"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const NewsletterAdminPage = lazy(() => import("./pages/NewsletterAdminPage"));
const AdminLeads = lazy(() => import("./pages/admin/AdminLeads"));
const AdminCases = lazy(() => import("./pages/admin/AdminCases"));
const AdminCaseEditor = lazy(() => import("./pages/admin/AdminCaseEditor"));
import { getLangFromHostname } from "@/hooks/use-lang-from-host";
import ScrollToTop from "./components/ScrollToTop";
import CookieBanner from "@/components/ui/cookie-banner";
import ChatWidget from "@/components/ui/chat-widget";
import { useScrollTracking } from "@/hooks/useScrollTracking";
import ClientOnly from "@/components/ClientOnly";

// Eager imports — necesario para prerender SSG (renderToString no espera Suspense).
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Terminos from "./pages/Terminos";
import SeoEcommerce from "./pages/SeoEcommerce";
import DiseneoWeb from "./pages/DiseneoWeb";
import AsesoriasMarketing from "./pages/AsesoriasMarketing";
import OptimizacionLinkedin from "./pages/OptimizacionLinkedin";
import CasosDeExito from "./pages/CasosDeExito";
import CasoDetalle from "./pages/CasoDetalle";
import Contacto from "./pages/Contacto";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import VCard from "./pages/VCard";
import Privacidad from "./pages/Privacidad";
import Cookies from "./pages/Cookies";
import QueEsGeo from "./pages/QueEsGeo";
import GeoVsSeo from "./pages/GeoVsSeo";
import GeoParaShopify from "./pages/GeoParaShopify";
import GeoParaWooCommerce from "./pages/GeoParaWooCommerce";
import GeoParaVtex from "./pages/GeoParaVtex";
import EstudioVisibilidadIA from "./pages/EstudioVisibilidadIA";
import CalculadoraVisibilidadIA from "./pages/CalculadoraVisibilidadIA";
import SeoSpecialtyPage from "./pages/SeoSpecialtyPage";
import { GEO_SEO_TECNICO_AGENCIAS, HOLIDAY_COVERAGE, SEO_HOURS_ES } from "./content/seoSpecialties";
import PositioningPage from "./pages/PositioningPage";
import BestProvidersPage from "./pages/BestProvidersPage";
import WhiteLabelVsInHouse from "./pages/WhiteLabelVsInHouse";
import SeoAbout from "./pages/SeoAbout";
import SeoNewsletter from "./pages/SeoNewsletter";
import NewsletterEdition from "./pages/NewsletterEdition";
import SeoEcommerceEs from "./pages/SeoEcommerceEs";
import SeoCases from "./pages/SeoCases";
import SeoResources from "./pages/SeoResources";
import MuestraAgencias from "./pages/MuestraAgencias";
import SeoBlog from "./pages/SeoBlog";
import SeoContact from "./pages/SeoContact";

const queryClient = new QueryClient();

const RouteTracker = () => {
  useScrollTracking();
  return null;
};

/**
 * Deriva `lang` de la URL cuando estamos en SSR (sin `window`).
 * En cliente se usa hostname como fallback.
 */
function resolveLang(url?: string): "es" | "en" | "pt" {
  if (url) {
    if (url.startsWith("/en")) return "en";
    if (url.startsWith("/pt")) return "pt";
    return "es";
  }
  return getLangFromHostname();
}

interface AppProps {
  /** URL para SSR / prerender. Si se pasa, se usa StaticRouter. */
  url?: string;
}

const AppRoutes = ({ hostLang }: { hostLang: "es" | "en" | "pt" }) => (
  <Routes>
    <Route path="/" element={<Index lang={hostLang} />} />

    {/* Fase 1 (Sprint 2): nuevas puertas de entrada */}
    {/* Fase 4 (Sprint 4): diagnóstico empresarial interactivo */}
    {/* Laboratorio Ferova: hub de herramientas + calculadoras */}

    {/* Fase 9 (Sprint 6): productos */}

    <Route path="/servicios/seo-ecommerce" element={<SeoEcommerceEs />} />
    <Route path="/seo-para-agencias" element={<SeoSpecialtyPage kind="agencies" lang="es" />} />
    <Route path="/seo-por-horas" element={<SeoSpecialtyPage content={SEO_HOURS_ES} lang="es" />} />
    <Route path="/geo/seo-tecnico-para-agencias" element={<SeoSpecialtyPage content={GEO_SEO_TECNICO_AGENCIAS} lang="es" />} />
    <Route path="/cobertura-seo-vacaciones" element={<SeoSpecialtyPage content={HOLIDAY_COVERAGE.es} lang="es" />} />
    <Route path="/en/holiday-seo-coverage" element={<SeoSpecialtyPage content={HOLIDAY_COVERAGE.en} lang="en" />} />
    <Route path="/auditoria-seo-tecnica" element={<SeoSpecialtyPage kind="audit" lang="es" />} />
    <Route path="/migraciones-seo" element={<SeoSpecialtyPage kind="migrations" lang="es" />} />
    {/* Equivalentes en inglés — slugs alineados a keyword verificada (ver seoSpecialties.ts) */}
    <Route path="/en/white-label-seo-for-agencies" element={<SeoSpecialtyPage kind="agencies" lang="en" />} />
    <Route path="/en/technical-seo-audit-services" element={<SeoSpecialtyPage kind="audit" lang="en" />} />
    <Route path="/en/seo-migration-services" element={<SeoSpecialtyPage kind="migrations" lang="en" />} />
    {/* Páginas de posicionamiento — ver src/content/positioning.ts */}
    <Route path="/en/outsource-seo-services" element={<PositioningPage kind="outsource-seo-services" />} />
    <Route path="/en/map-ranking-alternative" element={<PositioningPage kind="map-ranking-alternative" />} />
    <Route path="/en/best-white-label-seo-providers-for-ecommerce" element={<BestProvidersPage />} />
    <Route path="/en/white-label-seo-vs-in-house" element={<WhiteLabelVsInHouse />} />
    <Route path="/services/ecommerce-seo" element={<SeoEcommerce lang={hostLang} />} />
    <Route path="/services/web-design" element={<DiseneoWeb lang={hostLang} />} />
    <Route path="/servicios/pauta-digital" element={<Navigate replace to="/" />} />
    <Route path="/services/digital-ads" element={<Navigate replace to="/en" />} />
    <Route path="/servicios/diseno-logos" element={<Navigate replace to="/" />} />
    <Route path="/services/logo-design" element={<Navigate replace to="/en" />} />
    <Route path="/services/marketing-consulting" element={<AsesoriasMarketing lang={hostLang} />} />
    <Route path="/services/linkedin-optimization" element={<OptimizacionLinkedin lang={hostLang} />} />
    <Route path="/casos-de-exito" element={<SeoCases />} />
    <Route path="/case-studies" element={<CasosDeExito lang={hostLang} />} />
    <Route path="/casos-de-exito/:id" element={<CasoDetalle lang={hostLang} />} />
    <Route path="/case-studies/:id" element={<CasoDetalle lang={hostLang} />} />
    <Route path="/contacto" element={<SeoContact />} />
    <Route path="/contact" element={<Contacto lang={hostLang} />} />
    <Route path="/blog" element={<SeoBlog />} />
    <Route path="/blog/:slug" element={<BlogPost lang={hostLang} />} />
    {/* Panel admin unificado (Ferova Admin). */}
    <Route path="/admin" element={<Suspense fallback={null}><AdminGuard><AdminDashboard /></AdminGuard></Suspense>} />
    <Route path="/admin/leads" element={<Suspense fallback={null}><AdminGuard><AdminLeads /></AdminGuard></Suspense>} />
    <Route path="/admin/casos" element={<Suspense fallback={null}><AdminGuard><AdminCases /></AdminGuard></Suspense>} />
    <Route path="/admin/casos/nuevo" element={<Suspense fallback={null}><AdminGuard><AdminCaseEditor /></AdminGuard></Suspense>} />
    <Route path="/admin/casos/:id/editar" element={<Suspense fallback={null}><AdminGuard><AdminCaseEditor /></AdminGuard></Suspense>} />
    <Route path="/admin/blog" element={<Suspense fallback={null}><AdminGuard><AdminBlogList /></AdminGuard></Suspense>} />
    <Route path="/admin/blog/nuevo" element={<Suspense fallback={null}><AdminGuard><AdminBlogEditor /></AdminGuard></Suspense>} />
    <Route path="/admin/blog/:id/editar" element={<Suspense fallback={null}><AdminGuard><AdminBlogEditor /></AdminGuard></Suspense>} />
    <Route path="/admin/newsletter" element={<Suspense fallback={null}><AdminGuard><NewsletterAdminPage /></AdminGuard></Suspense>} />
    <Route path="/recursos" element={<SeoResources lang="es" />} />
    <Route path="/recursos/paquete-muestra-agencias" element={<MuestraAgencias />} />
    <Route path="/resources" element={<SeoResources lang="en" />} />
    <Route path="/newsletter" element={<SeoNewsletter lang="es" />} />
    <Route path="/newsletter/:slug" element={<NewsletterEdition />} />
    <Route path="/en/newsletter" element={<SeoNewsletter lang="en" />} />
    <Route path="/sobre-nosotros" element={<SeoAbout lang="es" />} />
    <Route path="/en/about-me" element={<SeoAbout lang="en" />} />
    {/* /about era una página antigua de Ferova Agency duplicada de /sobre-nosotros. */}
    <Route path="/about" element={<Navigate replace to="/sobre-nosotros" />} />
    <Route path="/terminos" element={<Terminos lang={hostLang} />} />
    <Route path="/terms" element={<Terminos lang={hostLang} />} />
    <Route path="/servicios/whatsapp-business" element={<Navigate replace to="/" />} />
    <Route path="/services/whatsapp-business" element={<Navigate replace to="/en" />} />
    <Route path="/servicios/whatsapp-ia-bot" element={<Navigate replace to="/" />} />
    <Route path="/services/whatsapp-ai-bot" element={<Navigate replace to="/en" />} />
    <Route path="/pt/whatsapp-ia-bot" element={<Navigate replace to="/pt" />} />

    <Route path="/en" element={<Index lang="en" />} />
    <Route path="/en/services/ecommerce-seo" element={<SeoEcommerce lang="en" />} />
    <Route path="/en/services/digital-ads" element={<Navigate replace to="/en" />} />
    <Route path="/en/services/logo-design" element={<Navigate replace to="/en" />} />
    <Route path="/en/case-studies" element={<CasosDeExito lang="en" />} />
    <Route path="/en/case-studies/:id" element={<CasoDetalle lang="en" />} />
    <Route path="/en/contact" element={<Contacto lang="en" />} />
    <Route path="/en/blog" element={<Blog lang="en" />} />
    <Route path="/en/blog/:slug" element={<BlogPost lang="en" />} />
    <Route path="/en/resources" element={<SeoResources lang="en" />} />
    <Route path="/en/terms" element={<Terminos lang="en" />} />

    <Route path="/pt" element={<Index lang="pt" />} />
    <Route path="/pt/seo-ecommerce" element={<SeoEcommerce lang="pt" />} />
    <Route path="/pt/anuncios-digitais" element={<Navigate replace to="/pt" />} />
    <Route path="/pt/design-logos" element={<Navigate replace to="/pt" />} />
    <Route path="/pt/whatsapp-business" element={<Navigate replace to="/pt" />} />
    <Route path="/pt/casos-de-sucesso" element={<CasosDeExito lang="pt" />} />
    <Route path="/pt/casos-de-sucesso/:id" element={<CasoDetalle lang="pt" />} />
    <Route path="/pt/contato" element={<Contacto lang="pt" />} />
    <Route path="/pt/blog" element={<Navigate replace to="/blog" />} />
    <Route path="/pt/blog/:slug" element={<Navigate replace to="/blog" />} />
    <Route path="/pt/recursos" element={<SeoResources lang="es" />} />
    <Route path="/pt/termos" element={<Terminos lang="pt" />} />

    <Route path="/newsletter/admin" element={<Navigate replace to="/admin/newsletter" />} />

    <Route path="/contacto-digital" element={<VCard />} />


    <Route path="/privacidad" element={<Privacidad lang={hostLang} />} />
    <Route path="/cookies" element={<Cookies lang={hostLang} />} />
    <Route path="/en/privacy" element={<Privacidad lang="en" />} />
    <Route path="/en/cookies" element={<Cookies lang="en" />} />
    <Route path="/pt/privacidade" element={<Privacidad lang="pt" />} />
    <Route path="/pt/cookies" element={<Cookies lang="pt" />} />





    <Route path="/servicios/web-economica" element={<Navigate replace to="/" />} />
    <Route path="/en/services/starter-web" element={<Navigate replace to="/en" />} />
    <Route path="/pt/web-economica" element={<Navigate replace to="/pt" />} />

    <Route path="/que-es-geo" element={<QueEsGeo lang="es" />} />
    <Route path="/en/what-is-geo" element={<QueEsGeo lang="en" />} />
    <Route path="/pt/o-que-e-geo" element={<QueEsGeo lang="pt" />} />

    <Route path="/geo-vs-seo" element={<GeoVsSeo lang="es" />} />
    <Route path="/en/geo-vs-seo" element={<GeoVsSeo lang="en" />} />
    <Route path="/pt/geo-vs-seo" element={<GeoVsSeo lang="pt" />} />

    <Route path="/geo-para-shopify" element={<GeoParaShopify lang="es" />} />
    <Route path="/en/geo-for-shopify" element={<GeoParaShopify lang="en" />} />
    <Route path="/pt/geo-para-shopify" element={<GeoParaShopify lang="pt" />} />

    <Route path="/geo-para-woocommerce" element={<GeoParaWooCommerce lang="es" />} />
    <Route path="/en/geo-for-woocommerce" element={<GeoParaWooCommerce lang="en" />} />
    <Route path="/pt/geo-para-woocommerce" element={<GeoParaWooCommerce lang="pt" />} />

    <Route path="/geo-para-vtex" element={<GeoParaVtex lang="es" />} />
    <Route path="/en/geo-for-vtex" element={<GeoParaVtex lang="en" />} />
    <Route path="/pt/geo-para-vtex" element={<GeoParaVtex lang="pt" />} />

    <Route path="/estudio-visibilidad-ia-ecommerce-hispano-2026" element={<EstudioVisibilidadIA lang="es" />} />
    <Route path="/en/ai-visibility-study-hispanic-ecommerce-2026" element={<EstudioVisibilidadIA lang="en" />} />
    <Route path="/pt/estudo-visibilidade-ia-ecommerce-hispano-2026" element={<EstudioVisibilidadIA lang="pt" />} />

    <Route path="/herramientas/calculadora-visibilidad-ia" element={<CalculadoraVisibilidadIA lang="es" />} />
    <Route path="/recursos/herramientas/evaluador-preparacion-ai-search" element={<CalculadoraVisibilidadIA lang="es" />} />
    <Route path="/en/tools/ai-visibility-calculator" element={<CalculadoraVisibilidadIA lang="en" />} />
    <Route path="/pt/ferramentas/calculadora-visibilidade-ia" element={<CalculadoraVisibilidadIA lang="pt" />} />

    <Route path="*" element={<NotFound />} />
  </Routes>
);

/**
 * Widgets globales en el idioma de la ruta. Con solo `hostLang` salían en
 * español en las páginas /en/* de seoparaecommerce.co (aviso de cookies,
 * popup, chat): un bloque en español dentro de una página en inglés. Aquí el
 * prefijo de la ruta manda y `hostLang` queda como valor por defecto; se
 * recalcula en cada navegación porque usa useLocation.
 */
const GlobalWidgets = ({ hostLang }: { hostLang: "es" | "en" | "pt" }) => {
  const { pathname } = useLocation();
  const lang =
    pathname === "/en" || pathname.startsWith("/en/")
      ? "en"
      : pathname === "/pt" || pathname.startsWith("/pt/")
        ? "pt"
        : hostLang;
  // El admin es una herramienta interna: sin Fera, popups ni aviso de cookies.
  if (pathname === "/admin" || pathname.startsWith("/admin/") || pathname.startsWith("/newsletter/admin")) return null;
  return (
    <ClientOnly>
      <ExitIntentPopup lang={lang} />
      <AiAdvisorChat lang={lang} />
      <CookieBanner lang={lang} />
      <ChatWidget lang={lang} />
    </ClientOnly>
  );
};

const AppInner = ({ hostLang }: { hostLang: "es" | "en" | "pt" }) => (
  <>
    <RouteTracker />
    {/* Widgets globales solo client-side — no aparecen en HTML prerender. */}
    <GlobalWidgets hostLang={hostLang} />
    <ScrollToTop />
    <AppRoutes hostLang={hostLang} />
  </>
);

const App = ({ url }: AppProps = {}) => {
  const hostLang = resolveLang(url);
  const body = (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <ClientOnly>
          <Toaster />
          <Sonner />
        </ClientOnly>
        {url ? (
          <StaticRouter location={url}>
            <AppInner hostLang={hostLang} />
          </StaticRouter>
        ) : (
          <BrowserRouter>
            <AppInner hostLang={hostLang} />
          </BrowserRouter>
        )}
      </TooltipProvider>
    </QueryClientProvider>
  );
  return body;
};

export default App;
