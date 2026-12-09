import Script from "next/script";
import { env } from "@/lib/env";
import { CapturaUtm } from "./captura-utm";

/** Carga GA4 o Plausible solo si están configurados. */
export function Analitica() {
  return (
    <>
      <CapturaUtm />
      {env.plausibleDomain && (
        <Script defer data-domain={env.plausibleDomain} src="https://plausible.io/js/script.js" strategy="afterInteractive" />
      )}
      {env.gaId && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${env.gaId}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${env.gaId}',{anonymize_ip:true});`}
          </Script>
        </>
      )}
    </>
  );
}
