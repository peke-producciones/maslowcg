/** Normaliza la fuente de tráfico a: instagram, facebook, linkedin, whatsapp, tiktok, google, correo, otro, directo. */
export function normalizarFuente(utmSource?: string | null, referente?: string | null): string {
  const s = (utmSource ?? "").toLowerCase();
  const r = (referente ?? "").toLowerCase();
  const casos: [string, RegExp][] = [
    ["instagram", /instagram|^ig$/],
    ["facebook", /facebook|^fb$|fb\.com|m\.facebook/],
    ["linkedin", /linkedin|lnkd/],
    ["whatsapp", /whatsapp|^wa$|wa\.me/],
    ["tiktok", /tiktok/],
    ["google", /google/],
    ["correo", /^alerta|email|correo|newsletter|mailchimp/],
  ];
  for (const [nombre, re] of casos) if (re.test(s)) return nombre;
  if (s) return "otro";
  for (const [nombre, re] of casos) if (re.test(r)) return nombre;
  if (r && !r.includes("maslowcg.com") && !r.includes("localhost")) return "otro";
  return "directo";
}
