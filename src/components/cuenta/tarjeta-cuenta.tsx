import { Panal } from "@/components/sitio/panal";

/** Marco visual de las páginas de acceso. */
export function TarjetaCuenta({ titulo, subtitulo, children, pie }: { titulo: string; subtitulo?: React.ReactNode; children: React.ReactNode; pie?: React.ReactNode }) {
  return (
    <div className="relative overflow-hidden bg-gris-50">
      <Panal className="text-azul" opacidad={0.08} />
      <div className="contenedor relative flex justify-center py-10 sm:py-16">
        <div className="w-full max-w-md">
          <div className="rounded-3xl bg-white p-6 shadow-elevada ring-1 ring-gris-200 sm:p-8">
            <h1 className="text-2xl sm:text-3xl">{titulo}</h1>
            {subtitulo && <p className="mt-2 text-gris-600">{subtitulo}</p>}
            <div className="mt-6">{children}</div>
          </div>
          {pie && <div className="mt-6 text-center text-sm text-gris-600">{pie}</div>}
        </div>
      </div>
    </div>
  );
}
