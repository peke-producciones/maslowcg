import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://127.0.0.1:54321";
const supabaseHost = new URL(supabaseUrl);

const nextConfig: NextConfig = {
  // Modelo de caché clásico (ISR + render dinámico donde hay sesión).
  // Ver docs/propuesta.md, sección 2.
  cacheComponents: false,
  poweredByHeader: false,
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
      // CV de hasta 5 MB + campos del formulario.
      bodySizeLimit: "6mb",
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
