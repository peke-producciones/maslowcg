import { redirect } from "next/navigation";
import { esStaff, obtenerSesion } from "@/lib/sesion";

/** Punto de entrada de "Mi cuenta": envía a cada quien a su panel. */
export default async function Cuenta({ searchParams }: { searchParams: Promise<{ aviso?: string }> }) {
  const s = await obtenerSesion();
  if (!s) redirect("/cuenta/ingresar");
  const { aviso } = await searchParams;
  const q = aviso ? `?aviso=${encodeURIComponent(aviso)}` : "";
  redirect(esStaff(s.perfil.rol) ? `/portal${q}` : `/candidato${q}`);
}
