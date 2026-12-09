import { Encabezado } from "@/components/sitio/encabezado";
import { Pie } from "@/components/sitio/pie";

export default function LayoutSitio({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Encabezado />
      <main id="contenido" className="flex-1">{children}</main>
      <Pie />
    </>
  );
}
