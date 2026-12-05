import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { products } from "@/data/products";

const SITE_URL = "https://www.aitsoluciones.lat";
const pages: Record<string, [string, string]> = {
  "/": ["Guerrero Gallego | Instrumentación Industrial Colombia", "Instrumentación industrial, PLC, transmisores, válvulas y variadores en Colombia. Validación técnica local. Bogotá."],
  "/tienda": ["Catálogo Industrial — PLCs, Transmisores | Guerrero Gallego", "Catálogo de PLCs, transmisores, variadores, válvulas e instrumentación industrial. Disponibilidad y cotización en Colombia."],
  "/servicios": ["Servicios Industriales: Calibración y Automatización | GG", "Calibración, automatización, puesta en marcha, diagnóstico y mantenimiento de instrumentación y control industrial."],
  "/sobre-nosotros": ["Quiénes Somos | Guerrero Gallego Instrumentación", "Suministro de equipos de instrumentación, automatización y soporte técnico para la industria. Bogotá, Colombia."],
  "/contacto": ["Solicitar Cotización Industrial | Guerrero Gallego", "Solicite una cotización técnica de PLCs, transmisores, válvulas o servicios industriales. Respuesta en 24 h. Bogotá."],
  "/privacidad": ["Política de Privacidad | Guerrero Gallego", "Política de tratamiento de datos personales de Guerrero Gallego. Consulte sus derechos y el uso de su información."],
  "/terminos": ["Términos y Condiciones | Guerrero Gallego", "Condiciones de uso del catálogo, solicitudes de cotización, disponibilidad y servicios técnicos de Guerrero Gallego."],
};

/** Trunca a máx. 155 chars en límite de palabra, añade «…» si se cortó. */
const truncateDescription = (text: string, max = 155): string => {
  const clean = text.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]|[^\x00-\x7FÀ-ɏЀ-ӿ]/g, "").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max).replace(/\s+\S*$/, "");
  return cut + "…";
};

const upsertMeta = (selector: string, attribute: "content" | "property", value: string) => {
  let element = document.querySelector<HTMLMetaElement>(selector);
  if (!element) { element = document.createElement("meta"); element.setAttribute(attribute, selector.match(/\[([^=]+)=/)?.[1] ?? attribute); document.head.appendChild(element); }
  element.setAttribute("content", value);
};

const upsertJsonLd = (id: string, data: unknown) => {
  let script = document.getElementById(id) as HTMLScriptElement | null;
  if (!script) { script = document.createElement("script"); script.id = id; script.type = "application/ld+json"; document.head.appendChild(script); }
  script.textContent = JSON.stringify(data);
};

export function SEO() {
  const { pathname } = useLocation();
  useEffect(() => {
    const normalizedPath = pathname === "/" ? "/" : pathname.replace(/\/$/, "");
    const product = normalizedPath.startsWith("/tienda/") ? products.find((p) => p.sku === decodeURIComponent(normalizedPath.split("/").pop() || "")) : undefined;
    const isKnownPage = Boolean(pages[normalizedPath] || product);
    // Para SEO del producto: si el título supera 60 chars, omitimos el brand para ahorrar espacio.
    const productSeoTitle = (() => {
      if (!product) return "";
      const full = `${product.name} | ${product.brand} | Guerrero Gallego`;
      if (full.length <= 60) return full;
      const short = `${product.name} | Guerrero Gallego`;
      if (short.length <= 60) return short;
      // Último recurso: truncar el nombre del producto
      const maxName = 60 - " | Guerrero Gallego".length;
      return `${product.name.slice(0, maxName).replace(/\s\S*$/, "")}… | Guerrero Gallego`;
    })();
    const [title, description] = product
      ? [
          productSeoTitle,
          truncateDescription(`${product.description} Consulte disponibilidad y cotización en Colombia.`),
        ]
      : pages[normalizedPath] || pages["/"];
    const canonical = SITE_URL + normalizedPath;

    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
    document.querySelector('meta[name="robots"]')?.setAttribute("content", isKnownPage ? "index, follow" : "noindex, follow");
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", canonical);
    upsertMeta('meta[property="og:title"]', "property", title);
    upsertMeta('meta[property="og:description"]', "property", description);
    upsertMeta('meta[property="og:url"]', "property", canonical);
    upsertMeta('meta[property="og:type"]', "property", product ? "product" : "website");
    const ogImage = product
      ? new URL(product.image, SITE_URL).toString()
      : SITE_URL + "/og-image.png";
    upsertMeta('meta[property="og:image"]', "property", ogImage);
    upsertMeta('meta[name="twitter:image"]', "name", ogImage);

    if (product) {
      upsertJsonLd("ait-product-schema", { "@context": "https://schema.org", "@type": "Product", name: product.name, description: product.description, image: [new URL(product.image, SITE_URL).toString()], sku: product.sku, brand: { "@type": "Brand", name: product.brand }, category: product.category, offers: product.price !== null ? { "@type": "Offer", url: canonical, priceCurrency: "COP", price: product.price, availability: "https://schema.org/InStock", seller: { "@type": "Organization", name: "Guerrero Gallego" } } : undefined });
      upsertJsonLd("ait-breadcrumb-schema", { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Inicio", item: SITE_URL + "/" }, { "@type": "ListItem", position: 2, name: "Tienda", item: SITE_URL + "/tienda" }, { "@type": "ListItem", position: 3, name: product.name, item: canonical }] });
    } else {
      document.getElementById("ait-product-schema")?.remove();
      document.getElementById("ait-breadcrumb-schema")?.remove();
    }
  }, [pathname]);
  return null;
}
