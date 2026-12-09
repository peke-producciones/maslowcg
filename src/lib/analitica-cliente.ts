"use client";
import { normalizarFuente } from "./fuente";

export type Utm = { fuente: string; utm_source?: string; utm_medium?: string; utm_campaign?: string; referente?: string };
const CLAVE = "mcg_utm";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    plausible?: (evento: string, opciones?: { props?: Record<string, string> }) => void;
  }
}

export function capturarUtm() {
  try {
    const p = new URLSearchParams(window.location.search);
    const source = p.get("utm_source");
    const referente = document.referrer ? new URL(document.referrer).hostname : "";
    const externo = Boolean(referente) && referente !== window.location.hostname;
    const yaHay = Boolean(sessionStorage.getItem(CLAVE));
    // Se registra al llegar con UTM o desde otro sitio; si no, solo la primera vez (directo).
    if (!source && !externo && yaHay) return;
    const utm: Utm = {
      fuente: normalizarFuente(source, externo ? referente : null),
      utm_source: source ?? undefined,
      utm_medium: p.get("utm_medium") ?? undefined,
      utm_campaign: p.get("utm_campaign") ?? undefined,
      referente: externo ? referente : undefined,
    };
    sessionStorage.setItem(CLAVE, JSON.stringify(utm));
    document.cookie = `${CLAVE}=${encodeURIComponent(JSON.stringify(utm))}; path=/; max-age=86400; samesite=lax`;
  } catch {
    /* sin almacenamiento disponible */
  }
}

export function leerUtm(): Utm {
  try {
    const v = sessionStorage.getItem(CLAVE);
    if (v) return JSON.parse(v);
  } catch {}
  return { fuente: "directo" };
}

function visitante() {
  try {
    let id = localStorage.getItem("mcg_v");
    if (!id) { id = crypto.randomUUID(); localStorage.setItem("mcg_v", id); }
    return id;
  } catch {
    return undefined;
  }
}

/** Registra un evento propio (para el dashboard) y lo replica en GA4/Plausible si existen. */
export function registrarEvento(tipo: "vista_vacante" | "postulacion_iniciada" | "postulacion_enviada", vacanteId: string, titulo?: string) {
  const utm = leerUtm();
  const cuerpo = JSON.stringify({ tipo, vacante_id: vacanteId, visitante: visitante(), ...utm });
  try {
    if (navigator.sendBeacon) navigator.sendBeacon("/api/eventos", new Blob([cuerpo], { type: "application/json" }));
    else fetch("/api/eventos", { method: "POST", body: cuerpo, headers: { "content-type": "application/json" }, keepalive: true });
  } catch {}
  const props = { vacante: titulo ?? vacanteId, fuente: utm.fuente };
  window.gtag?.("event", tipo, props);
  window.plausible?.(tipo, { props });
}
