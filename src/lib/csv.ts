/** CSV compatible con Excel en español (BOM UTF-8, separador coma, comillas dobles). */
export function aCsv(filas: (string | number | null | undefined)[][]) {
  const celda = (v: string | number | null | undefined) => {
    const t = v === null || v === undefined ? "" : String(v);
    // Evita inyección de fórmulas al abrir en Excel.
    const seguro = typeof v === "string" && /^[=+\-@\t\r]/.test(t) ? `'${t}` : t;
    return /[",\n;]/.test(seguro) ? `"${seguro.replace(/"/g, '""')}"` : seguro;
  };
  return "﻿" + filas.map((f) => f.map(celda).join(",")).join("\r\n");
}

export function respuestaCsv(nombre: string, filas: (string | number | null | undefined)[][]) {
  return new Response(aCsv(filas), {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="${nombre}"`,
      "cache-control": "no-store",
    },
  });
}
