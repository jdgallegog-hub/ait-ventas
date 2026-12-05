/**
 * generate-seo-pages.mjs
 *
 * Runs after `vite build`. Generates a static HTML file for every route so
 * that Google's crawler receives a fully populated <head> (title, description,
 * canonical, OG tags, JSON-LD) even before JavaScript executes.
 */

import { mkdir, readFile, writeFile } from "node:fs/promises";

const SITE_URL = "https://ait-ventas.vercel.app";

const routes = [
  {
    path: "/",
    title: "AIT Soluciones | Instrumentación y Automatización Industrial en Colombia",
    description: "Instrumentación industrial, PLC, transmisores, válvulas, variadores y soporte técnico en Colombia. Buscamos referencias y alternativas para sus requerimientos.",
    schema: {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "AIT Soluciones",
      url: SITE_URL + "/",
      potentialAction: { "@type": "SearchAction", target: { "@type": "EntryPoint", urlTemplate: SITE_URL + "/tienda?q={search_term_string}" }, "query-input": "required name=search_term_string" },
    },
    fallback: `<main>
      <h1>Instrumentación y Automatización Industrial en Colombia — AIT Soluciones</h1>
      <p>Suministro de transmisores, PLCs, válvulas de control, variadores de frecuencia e instrumentación industrial en Colombia. Soporte técnico, calibración y puesta en marcha desde Bogotá.</p>
      <nav>
        <a href="/tienda">Ver catálogo</a>
        <a href="/servicios">Servicios técnicos</a>
        <a href="/sobre-nosotros">Sobre nosotros</a>
        <a href="/contacto">Solicitar cotización</a>
      </nav>
    </main>`,
  },
  {
    path: "/tienda",
    title: "Catálogo de Instrumentación Industrial | AIT Soluciones",
    description: "PLCs, transmisores, variadores, válvulas y equipos de automatización industrial en Colombia. Cotización técnica en menos de 2 horas.",
    schema: {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Catálogo de Instrumentación y Automatización Industrial",
      description: "PLCs, transmisores, variadores, válvulas y equipos de automatización industrial en Colombia. Cotización técnica en menos de 2 horas.",
      url: SITE_URL + "/tienda",
      isPartOf: { "@type": "WebSite", name: "AIT Soluciones", url: SITE_URL + "/" },
      numberOfItems: 22,
    },
    fallback: `<main>
      <h1>Catálogo de instrumentación industrial en Colombia</h1>
      <p>PLCs, transmisores, variadores, válvulas y equipos de automatización industrial con referencias, fotografías y cotización técnica.</p>
      <nav>
        <a href="/">Inicio</a>
        <a href="/contacto">Solicitar cotización</a>
        <a href="/tienda/S7-1500">PLC Siemens S7-1500</a>
        <a href="/tienda/3300">Transmisor Rosemount 3300</a>
        <a href="/tienda/1766-L32BWA">PLC Allen-Bradley MicroLogix 1400</a>
        <a href="/tienda/FX5U-32MR/ES">PLC Mitsubishi iQ-F FX5U</a>
      </nav>
    </main>`,
  },
  {
    path: "/servicios",
    title: "Servicios de Instrumentación y Automatización Industrial | AIT",
    description: "Calibración, automatización, puesta en marcha, diagnóstico y mantenimiento de instrumentación y control industrial en Colombia.",
    schema: {
      "@context": "https://schema.org",
      "@type": "Service",
      name: "Servicios de Instrumentación y Automatización Industrial",
      provider: { "@type": "Organization", name: "AIT Soluciones Automáticas", url: SITE_URL + "/" },
      areaServed: { "@type": "Country", name: "Colombia" },
      serviceType: ["Calibración de instrumentos", "Automatización industrial", "Puesta en marcha", "Mantenimiento de instrumentación", "Diagnóstico de control"],
      url: SITE_URL + "/servicios",
    },
    fallback: `<main>
      <h1>Servicios de instrumentación y automatización industrial</h1>
      <p>Calibración de transmisores y válvulas, automatización de procesos, integración de PLCs, puesta en marcha y mantenimiento preventivo de instrumentación industrial en Colombia.</p>
      <nav><a href="/">Inicio</a> <a href="/contacto">Solicitar servicio</a></nav>
    </main>`,
  },
  {
    path: "/sobre-nosotros",
    title: "Sobre AIT Soluciones | Instrumentación y Automatización Industrial",
    description: "Conozca AIT Soluciones, su enfoque en instrumentación, automatización, suministro de equipos y soporte técnico para la industria en Colombia.",
    schema: {
      "@context": "https://schema.org",
      "@type": "AboutPage",
      name: "Sobre AIT Soluciones",
      url: SITE_URL + "/sobre-nosotros",
      isPartOf: { "@type": "WebSite", name: "AIT Soluciones", url: SITE_URL + "/" },
    },
    fallback: `<main>
      <h1>Sobre AIT Soluciones Automáticas</h1>
      <p>AIT Soluciones Automáticas es una empresa colombiana especializada en instrumentación industrial, automatización de procesos y suministro de equipos técnicos con soporte local.</p>
      <nav><a href="/">Inicio</a> <a href="/contacto">Contáctenos</a></nav>
    </main>`,
  },
  {
    path: "/contacto",
    title: "Cotización de Equipos Industriales | AIT Soluciones",
    description: "Solicite cotización técnica de PLC, transmisores, válvulas, variadores e instrumentación industrial. Atención desde Bogotá, Colombia.",
    schema: {
      "@context": "https://schema.org",
      "@type": "ContactPage",
      name: "Contacto y cotización — AIT Soluciones",
      url: SITE_URL + "/contacto",
      isPartOf: { "@type": "WebSite", name: "AIT Soluciones", url: SITE_URL + "/" },
    },
    fallback: `<main>
      <h1>Solicitar cotización de equipos industriales</h1>
      <p>Envíe su requerimiento de instrumentación, PLC, transmisores, válvulas o servicios técnicos. Respuesta en menos de 2 horas hábiles desde Bogotá.</p>
      <nav><a href="/">Inicio</a> <a href="/tienda">Ver catálogo</a></nav>
    </main>`,
  },
  {
    path: "/privacidad",
    title: "Política de Privacidad | AIT Soluciones",
    description: "Política de tratamiento de datos personales de AIT Soluciones Automáticas en Colombia.",
    schema: null,
    fallback: `<main>
      <h1>Política de privacidad y tratamiento de datos</h1>
      <p>Consulte la política de privacidad de AIT Soluciones Automáticas para el tratamiento de datos personales conforme a la ley colombiana.</p>
      <nav><a href="/">Inicio</a></nav>
    </main>`,
  },
  {
    path: "/terminos",
    title: "Términos y Condiciones | AIT Soluciones",
    description: "Condiciones de uso del catálogo, solicitudes de cotización, disponibilidad y servicios técnicos de AIT Soluciones.",
    schema: null,
    fallback: `<main>
      <h1>Términos y condiciones de uso</h1>
      <p>Consulte los términos y condiciones de uso del catálogo, solicitudes de cotización y servicios técnicos de AIT Soluciones Automáticas.</p>
      <nav><a href="/">Inicio</a></nav>
    </main>`,
  },
];

function buildPage(shellHtml, route) {
  const canonical = SITE_URL + route.path;
  let base = shellHtml
    .replace(/\s*<title>[\s\S]*?<\/title>/, "")
    .replace(/\s*<meta name="description"[^>]*>/g, "")
    .replace(/\s*<meta name="robots"[^>]*>/g, "")
    .replace(/\s*<!--[^>]*canonical[^>]*-->\s*/g, "")
    .replace(/\s*<link rel="canonical"[^>]*>/g, "")
    .replace(/\s*<meta property="og:title"[^>]*>/g, "")
    .replace(/\s*<meta property="og:description"[^>]*>/g, "")
    .replace(/\s*<meta property="og:url"[^>]*>/g, "")
    .replace(/\s*<meta property="og:type"[^>]*>/g, "")
    .replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "");

  const schemaTag = route.schema
    ? `\n    <script type="application/ld+json">${JSON.stringify(route.schema)}</script>`
    : "";

  const injectedHead = `
    <title>${route.title}</title>
    <meta name="description" content="${route.description}" />
    <meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1" />
    <link rel="canonical" href="${canonical}" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="${route.title}" />
    <meta property="og:description" content="${route.description}" />
    <meta property="og:url" content="${canonical}" />${schemaTag}`;

  return base
    .replace("</head>", `${injectedHead}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${route.fallback}</div>`);
}

const shell = await readFile("dist/index.html", "utf8");

for (const route of routes) {
  const page = buildPage(shell, route);
  const isRoot = route.path === "/";
  const dir = isRoot ? "dist" : `dist${route.path}`;
  const file = `${dir}/index.html`;
  if (!isRoot) {
    await mkdir(dir, { recursive: true });
  }
  await writeFile(file, page, "utf8");
  console.log(`✓ ${file}  (canonical: ${SITE_URL + route.path})`);
}

console.log(`\nSEO pages generated: ${routes.length} routes.`);
