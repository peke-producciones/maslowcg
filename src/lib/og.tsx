import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const tamanoOg = { width: 1200, height: 630 };

export async function fuentesOg() {
  const dir = join(process.cwd(), "src/assets/fuentes");
  const [m500, m700] = await Promise.all([
    readFile(join(dir, "montserrat-latin-500-normal.woff")),
    readFile(join(dir, "montserrat-latin-700-normal.woff")),
  ]);
  return [
    { name: "Montserrat", data: m500, weight: 500 as const, style: "normal" as const },
    { name: "Montserrat", data: m700, weight: 700 as const, style: "normal" as const },
  ];
}

export async function logoOg() {
  const png = await readFile(join(process.cwd(), "public/marca/logo-horizontal-plata.png"));
  return `data:image/png;base64,${png.toString("base64")}`;
}

/** Hexágonos de línea fina para el fondo (motivo de panal). */
export function PanalOg() {
  const hex = (x: number, y: number, r: number) => {
    const p = Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 3) * i + Math.PI / 6;
      return `${x + r * Math.cos(a)},${y + r * Math.sin(a)}`;
    }).join(" ");
    return <polygon key={`${x}-${y}`} points={p} fill="none" stroke="#1CBBF9" strokeOpacity="0.22" strokeWidth="1.5" />;
  };
  const r = 46, w = Math.sqrt(3) * r, h = 1.5 * r;
  const celdas = [];
  for (let fila = 0; fila < 6; fila++) for (let col = 0; col < 6; col++) celdas.push(hex(760 + col * w + (fila % 2) * (w / 2), fila * h, r));
  return (
    <svg width="1200" height="630" viewBox="0 0 1200 630" style={{ position: "absolute", top: 0, left: 0 }}>{celdas}</svg>
  );
}
