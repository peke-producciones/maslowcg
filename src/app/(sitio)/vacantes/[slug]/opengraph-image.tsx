import { ImageResponse } from "next/og";
import { obtenerVacante } from "@/lib/datos/vacantes";
import { etiquetaModalidad, etiquetaTipo, formatearApoyo } from "@/lib/formato";
import { fuentesOg, logoOg, PanalOg, tamanoOg } from "@/lib/og";

export const alt = "Vacante en Maslow Consulting Group";
export const size = tamanoOg;
export const contentType = "image/png";

export default async function Imagen({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [fuentes, logo, v] = await Promise.all([fuentesOg(), logoOg(), obtenerVacante(slug)]);
  const titulo = v?.titulo ?? "Vacante";
  const datos = v
    ? [etiquetaTipo[v.tipo!], `${v.ciudad} · ${etiquetaModalidad[v.modalidad!]}`, formatearApoyo({ apoyo_min: v.apoyo_min, apoyo_max: v.apoyo_max, apoyo_a_convenir: !!v.apoyo_a_convenir, tipo: v.tipo! })]
    : [];
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#002857", padding: 72, fontFamily: "Montserrat", position: "relative" }}>
        <PanalOg />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} alt="" height={56} style={{ height: 56 }} />
          <div style={{ display: "flex", padding: "10px 22px", borderRadius: 999, background: "#1CBBF9", color: "#001938", fontSize: 24, fontWeight: 700 }}>Vacante</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: titulo.length > 50 ? 54 : 66, fontWeight: 700, color: "#ffffff", lineHeight: 1.1, maxWidth: 1000 }}>{titulo}</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 16, marginTop: 32 }}>
            {datos.map((d) => (
              <div key={d} style={{ display: "flex", padding: "10px 20px", borderRadius: 14, border: "2px solid rgba(201,206,214,0.5)", color: "#e6e9ee", fontSize: 26, fontWeight: 500 }}>{d}</div>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 26, fontWeight: 500, color: "#1CBBF9" }}>maslowcg.com/vacantes · Postúlese en línea</div>
      </div>
    ),
    { ...size, fonts: fuentes },
  );
}
