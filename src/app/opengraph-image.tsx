import { ImageResponse } from "next/og";
import { fuentesOg, logoOg, PanalOg, tamanoOg } from "@/lib/og";

export const alt = "Maslow Consulting Group: talento joven para organizaciones que crecen";
export const size = tamanoOg;
export const contentType = "image/png";

export default async function Imagen() {
  const [fuentes, logo] = await Promise.all([fuentesOg(), logoOg()]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#001938", padding: 72, fontFamily: "Montserrat", position: "relative" }}>
        <PanalOg />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} alt="" height={64} style={{ height: 64 }} />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 64, fontWeight: 700, color: "#ffffff", lineHeight: 1.1, maxWidth: 820 }}>Talento joven para organizaciones que crecen</div>
          <div style={{ marginTop: 24, fontSize: 28, fontWeight: 500, color: "#c9ced6" }}>Vacantes · Practicantes · Capacitación · Coaching</div>
        </div>
        <div style={{ display: "flex", height: 8, width: 160, background: "#1CBBF9", borderRadius: 4 }} />
      </div>
    ),
    { ...size, fonts: fuentes },
  );
}
