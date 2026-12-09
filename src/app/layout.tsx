import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { env } from "@/lib/env";
import { Analitica } from "@/components/analitica";
import "./globals.css";

const montserrat = localFont({
  src: "./fonts/montserrat-latin-wght-normal.woff2",
  variable: "--font-montserrat",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: {
    default: "Maslow Consulting Group | Reclutamiento, practicantes y capacitación en Monterrey",
    template: "%s | Maslow Consulting Group",
  },
  description:
    "Consultora de Recursos Humanos en Monterrey: reclutamiento, administración de programas de practicantes y servicio social, capacitación, coaching y consultoría. Bolsa de prácticas y empleo.",
  applicationName: "Maslow Consulting Group",
  openGraph: {
    type: "website",
    locale: "es_MX",
    siteName: "Maslow Consulting Group",
  },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#002857",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX" className={montserrat.variable}>
      <body className="flex min-h-dvh flex-col font-sans">
        <a href="#contenido" className="saltar">Saltar al contenido</a>
        {children}
        <Analitica />
      </body>
    </html>
  );
}
