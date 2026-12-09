import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://127.0.0.1:54321";
const supabaseHost = new URL(supabaseUrl);

// Contexto del despliegue. Netlify define CONTEXT (production | deploy-preview | branch-deploy);
// otros hospedajes, VERCEL_ENV. Sin ninguno (local), un build de producción cuenta como producción.
const contexto = process.env.CONTEXT ?? process.env.VERCEL_ENV ?? (process.env.NODE_ENV === "production" ? "production" : "development");
const contextoProduccion = contexto === "production";
// URL del sitio: en producción la configurada (maslowcg.com); en previsualizaciones, la del propio
// despliegue, para que los enlaces de los correos (códigos, invitaciones) lleven a la previsualización.
const urlSitio = (contextoProduccion
  ? process.env.NEXT_PUBLIC_SITE_URL || process.env.URL
  : process.env.DEPLOY_PRIME_URL || process.env.NEXT_PUBLIC_SITE_URL) || "http://localhost:3000";
// Mientras el sitio viva en *.netlify.app (etapa de demostración) no cuenta como producción:
// no se indexa en Google (no compite con maslowcg.com) y las estadísticas incluyen datos demo.
const esProduccion = contextoProduccion && !new URL(urlSitio).hostname.endsWith(".netlify.app");

const nextConfig: NextConfig = {
  // Modelo de caché clásico (ISR + render dinámico donde hay sesión).
  // Ver docs/propuesta.md, sección 2.
  cacheComponents: false,
  poweredByHeader: false,
  env: {
    SITIO_URL: urlSitio.replace(/\/$/, ""),
    SITIO_PRODUCCION: esProduccion ? "1" : "0",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: supabaseHost.protocol.replace(":", "") as "http" | "https",
        hostname: supabaseHost.hostname,
        port: supabaseHost.port,
        pathname: "/storage/v1/object/public/**",
      },
    ],
    // Supabase local corre en 127.0.0.1; solo se permite fuera de producción.
    dangerouslyAllowLocalIP: process.env.NODE_ENV !== "production",
  },
  experimental: {
    serverActions: {
      // Los CV se suben directo a Supabase desde el navegador; aquí solo llegan
      // formularios y la imagen de un artículo (máx. 3 MB). Netlify acepta ~4.5 MB por envío.
      bodySizeLimit: "4mb",
    },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
        ],
      },
      {
        source: "/(portal|candidato)/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
  async redirects() {
    // URLs del WordPress anterior → sitio nuevo (301).
    // Las del portal de vacantes viejo se resuelven en src/app/jobfinderportal-master.
    return [
      { source: "/administracion-de-practicantes", destination: "/servicios/administracion-de-practicantes", statusCode: 301 },
      { source: "/capacitacion", destination: "/servicios/capacitacion", statusCode: 301 },
      { source: "/coaching", destination: "/servicios/coaching", statusCode: 301 },
      { source: "/diseno-de-procesos", destination: "/blog/diseno-de-procesos", statusCode: 301 },
      { source: "/organizacion-exitosa", destination: "/blog/organizacion-exitosa", statusCode: 301 },
      { source: "/todo-proceso-de-cambio", destination: "/blog/todo-proceso-de-cambio", statusCode: 301 },
      { source: "/category/:path*", destination: "/blog", statusCode: 301 },
      { source: "/author/:path*", destination: "/blog", statusCode: 301 },
      { source: "/feed", destination: "/blog", statusCode: 301 },
      { source: "/portfolio/:path*", destination: "/", statusCode: 301 },
      { source: "/maintenance-page", destination: "/", statusCode: 301 },
      { source: "/search-results-page", destination: "/vacantes", statusCode: 301 },
      { source: "/wp-admin/:path*", destination: "/portal", statusCode: 301 },
      { source: "/wp-login.php", destination: "/portal", statusCode: 301 },
      { source: "/wp-content/uploads/:path*", destination: "/", statusCode: 301 },
    ];
  },
};

export default nextConfig;
