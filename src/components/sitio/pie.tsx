import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "./logo";
import { Panal } from "./panal";
import { IconoFacebook, IconoInstagram, IconoLinkedin, IconoTiktok } from "./iconos-redes";
import { empresa, servicios } from "@/content/sitio";
import { formatearTelefono } from "@/lib/formato";

const redes = [
  { href: empresa.redes.instagram, nombre: "Instagram", Icono: IconoInstagram },
  { href: empresa.redes.tiktok, nombre: "TikTok", Icono: IconoTiktok },
  { href: empresa.redes.facebook, nombre: "Facebook", Icono: IconoFacebook },
  { href: empresa.redes.linkedin, nombre: "LinkedIn", Icono: IconoLinkedin },
];

export function Pie() {
  const anio = new Date().getFullYear();
  return (
    <footer className="sobre-oscuro relative overflow-hidden bg-noche text-plata">
      <Panal className="text-cian" opacidad={0.08} tamano={64} />
      <div className="contenedor relative grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo variante="plata" />
          <p className="text-sm leading-relaxed text-plata">
            Consultora de Recursos Humanos en Monterrey. <span className="text-white">{empresa.lema}.</span>
          </p>
          <ul className="flex gap-2" aria-label="Redes sociales">
            {redes.map(({ href, nombre, Icono }) => (
              <li key={nombre}>
                <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex size-11 items-center justify-center rounded-xl text-plata ring-1 ring-white/15 hover:bg-white/10 hover:text-cian">
                  <Icono className="size-5" />
                  <span className="sr-only">{nombre} (se abre en otra pestaña)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <nav aria-labelledby="pie-servicios">
          <h2 id="pie-servicios" className="text-sm font-semibold uppercase tracking-widest text-white">Servicios</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {servicios.map((s) => (
              <li key={s.slug}><Link className="text-plata no-underline hover:text-cian" href={`/servicios/${s.slug}`}>{s.nombre}</Link></li>
            ))}
            <li><Link className="text-plata no-underline hover:text-cian" href="/clientes">Clientes y aliados</Link></li>
          </ul>
        </nav>
        <nav aria-labelledby="pie-candidatos">
          <h2 id="pie-candidatos" className="text-sm font-semibold uppercase tracking-widest text-white">Candidatos</h2>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link className="text-plata no-underline hover:text-cian" href="/vacantes">Vacantes</Link></li>
            <li><Link className="text-plata no-underline hover:text-cian" href="/cuenta/registro">Crear cuenta</Link></li>
            <li><Link className="text-plata no-underline hover:text-cian" href="/cuenta/ingresar">Iniciar sesión</Link></li>
            <li><Link className="text-plata no-underline hover:text-cian" href="/blog">Blog</Link></li>
            <li><Link className="text-plata no-underline hover:text-cian" href="/portal">Acceso Maslow</Link></li>
          </ul>
        </nav>
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-widest text-white">Contacto</h2>
          <address className="mt-4 space-y-3 text-sm not-italic">
            <p className="flex gap-2"><MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-cian" />
              <span>{empresa.direccion.calle}<br />{empresa.direccion.colonia}, {empresa.direccion.ciudad}, N.L. C.P. {empresa.direccion.cp}</span></p>
            <p className="flex gap-2"><Phone aria-hidden className="mt-0.5 size-4 shrink-0 text-cian" />
              <a className="text-plata no-underline hover:text-cian" href={`tel:+52${empresa.telefono}`}>{formatearTelefono(empresa.telefono)}</a></p>
            <p className="flex gap-2"><Mail aria-hidden className="mt-0.5 size-4 shrink-0 text-cian" />
              <a className="text-plata no-underline hover:text-cian" href={`mailto:${empresa.correo}`}>{empresa.correo}</a></p>
          </address>
        </div>
      </div>
      <div className="relative border-t border-white/10">
        <div className="contenedor flex flex-col gap-3 py-6 text-xs text-plata sm:flex-row sm:items-center sm:justify-between">
          <p>© {anio} Maslow Consulting Group. Todos los derechos reservados.</p>
          <ul className="flex flex-wrap gap-4">
            <li><Link className="text-plata hover:text-cian" href="/aviso-de-privacidad">Aviso de privacidad</Link></li>
            <li><Link className="text-plata hover:text-cian" href="/terminos">Términos y condiciones</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
