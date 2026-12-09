import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Award, Building2, GraduationCap, Quote, Search } from "lucide-react";
import { BotonEnlace, clasesBoton } from "@/components/ui/boton";
import { Panal, Hexagono } from "@/components/sitio/panal";
import { Seccion } from "@/components/sitio/seccion";
import { IconoServicio } from "@/components/sitio/icono-servicio";
import { TarjetaVacante } from "@/components/vacantes/tarjeta-vacante";
import { pasosCandidato, servicios, testimonios } from "@/content/sitio";
import { obtenerTextos } from "@/lib/datos/textos";
import { vacantesRecientes } from "@/lib/datos/vacantes";
import { listarArticulos } from "@/lib/datos/articulos";
import { formatearFecha } from "@/lib/formato";

export const revalidate = 300;

export default async function Inicio() {
  const [t, vacantes, articulos] = await Promise.all([obtenerTextos(), vacantesRecientes(6), listarArticulos(3)]);

  return (
    <>
      {/* Portada */}
      <section className="sobre-oscuro relative overflow-hidden bg-noche">
        <Panal className="text-cian" opacidad={0.1} tamano={60} />
        <div className="absolute -left-40 top-20 size-[28rem] rounded-full bg-azul/20 blur-3xl" aria-hidden />
        <div className="contenedor relative grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
          <div>
            <p className="eyebrow">Consultora de Recursos Humanos · Monterrey</p>
            <h1 className="mt-4 text-4xl leading-[1.1] text-white sm:text-5xl lg:text-6xl">{t["inicio.titulo"]}</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-plata">{t["inicio.subtitulo"]}</p>
            <div className="mt-8 grid gap-3 sm:flex sm:flex-wrap">
              <BotonEnlace href="/vacantes" variante="acento" tamano="lg">
                <GraduationCap aria-hidden className="size-5" /> Busco prácticas o empleo
              </BotonEnlace>
              <BotonEnlace href="/contacto" variante="contorno-claro" tamano="lg">
                <Building2 aria-hidden className="size-5" /> Busco talento / cotizar
              </BotonEnlace>
            </div>
            <form action="/vacantes" role="search" aria-label="Buscar vacantes" className="mt-8 flex max-w-xl gap-2 rounded-2xl bg-white/10 p-2 ring-1 ring-white/15 backdrop-blur">
              <label className="relative flex-1">
                <span className="sr-only">Buscar vacantes por puesto o carrera</span>
                <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-plata" />
                <input name="q" type="search" placeholder="Ej. contabilidad, derecho, ingeniería" className="h-12 w-full rounded-xl bg-transparent pl-10 pr-3 text-white placeholder:text-plata/80 focus:outline-none" />
              </label>
              <button type="submit" className={clasesBoton("acento", "md", "h-12")}>Buscar</button>
            </form>
          </div>
          <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] ring-1 ring-white/15 [clip-path:polygon(8%_0,100%_0,100%_92%,92%_100%,0_100%,0_8%)]">
              <Image src="/fotos/hero-estudiantes.jpg" alt="Grupo de estudiantes universitarios conversando en las escaleras de su campus" fill priority sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
            </div>
            <div className="absolute -bottom-6 left-4 flex items-center gap-3 rounded-2xl bg-white p-3 pr-5 shadow-elevada sm:left-8">
              <Image src="/bienestar/distintivo-fw2026.png" alt="Distintivo Factor Wellbeing 360: Empresa promotora de bienestar 2026" width={495} height={800} className="h-16 w-auto" />
              <p className="text-sm font-semibold leading-tight text-navy">Empresa Promotora<br />de Bienestar 2026</p>
            </div>
          </div>
        </div>
      </section>

      {/* Dos públicos */}
      <section aria-label="¿Qué necesita?" className="bg-white pt-16 sm:pt-20">
        <div className="contenedor grid gap-6 md:grid-cols-2">
          <article className="relative overflow-hidden rounded-2xl bg-cian-50 ring-1 ring-cian/30">
            <div className="grid sm:grid-cols-[1fr_0.8fr]">
              <div className="p-7">
                <p className="eyebrow">Estudiantes y recién egresados</p>
                <h2 className="mt-2 text-2xl">Busco prácticas o empleo</h2>
                <p className="mt-3 text-gris-700">Encuentre prácticas profesionales, servicio social y primer empleo en empresas líderes. Postúlese desde su celular en minutos.</p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <BotonEnlace href="/vacantes">Ver vacantes</BotonEnlace>
                  <BotonEnlace href="/cuenta/registro" variante="contorno">Crear cuenta</BotonEnlace>
                </div>
              </div>
              <div className="relative hidden min-h-56 sm:block">
                <Image src="/fotos/candidato-oficina.jpg" alt="" fill sizes="20vw" className="object-cover object-top" />
              </div>
            </div>
          </article>
          <article className="sobre-oscuro relative overflow-hidden rounded-2xl bg-navy">
            <Panal className="text-cian" opacidad={0.12} tamano={44} />
            <div className="relative p-7">
              <p className="eyebrow">Empresas</p>
              <h2 className="mt-2 text-2xl text-white">Busco talento / cotizar</h2>
              <p className="mt-3 text-plata">Reclutamiento, programas de practicantes, capacitación y coaching para su organización. Le respondemos en menos de un día hábil.</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <BotonEnlace href="/contacto" variante="acento">Solicitar cotización</BotonEnlace>
                <BotonEnlace href="/servicios" variante="contorno-claro">Portafolio de servicios</BotonEnlace>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* Vacantes recientes */}
      <Seccion id="vacantes" eyebrow="Bolsa de empleo" titulo="Vacantes recientes"
        accion={<Link href="/vacantes" className="inline-flex items-center gap-1 font-semibold text-navy-600">Ver todas <ArrowRight aria-hidden className="size-4" /></Link>}>
        {vacantes.length ? (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {vacantes.map((v) => <li key={v.id}><TarjetaVacante v={v} /></li>)}
          </ul>
        ) : (
          <p className="text-gris-600">Por el momento no hay vacantes publicadas. Cree su cuenta para recibir alertas de nuevas oportunidades.</p>
        )}
      </Seccion>

      {/* Servicios */}
      <Seccion id="servicios" fondo="gris" eyebrow="Portafolio de servicios" titulo="Soluciones de Recursos Humanos para su organización"
        descripcion="Acompañamos a las empresas en cada etapa del ciclo del talento: atracción, integración, desarrollo y liderazgo.">
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {servicios.map((s) => (
            <li key={s.slug}>
              <article className="group relative flex h-full flex-col rounded-2xl bg-white p-6 shadow-tarjeta ring-1 ring-gris-200 transition hover:ring-azul/40">
                <Hexagono><IconoServicio icono={s.icono} className="size-6" /></Hexagono>
                <h3 className="mt-4 text-lg">
                  <Link href={`/servicios/${s.slug}`} className="text-navy no-underline after:absolute after:inset-0 group-hover:underline">{s.nombre}</Link>
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-gris-600">{s.resumen}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-navy-600" aria-hidden>Conocer más <ArrowRight className="size-4" /></span>
              </article>
            </li>
          ))}
        </ul>
      </Seccion>

      {/* Cifras */}
      <section aria-label="Maslow en cifras" className="sobre-oscuro relative overflow-hidden bg-navy py-14">
        <Panal className="text-cian" opacidad={0.08} />
        <dl className="contenedor relative grid gap-8 text-center sm:grid-cols-3">
          {([1, 2, 3] as const).map((n) => (
            <div key={n}>
              <dt className="sr-only">{t[`inicio.cifra${n}.texto`]}</dt>
              <dd className="text-5xl font-bold text-white">{t[`inicio.cifra${n}.valor`]}</dd>
              <dd className="mt-2 text-plata">{t[`inicio.cifra${n}.texto`]}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Bienestar 2026 */}
      <Seccion id="bienestar">
        <div className="grid items-center gap-10 rounded-[2rem] bg-gris-50 p-8 ring-1 ring-gris-200 sm:p-12 lg:grid-cols-[auto_1fr]">
          <div className="mx-auto">
            <Image src="/bienestar/distintivo-fw2026.png" alt="Distintivo Factor Wellbeing 360: Empresa promotora de bienestar 2026" width={495} height={800} className="h-56 w-auto" />
          </div>
          <div>
            <p className="eyebrow flex items-center gap-2"><Award aria-hidden className="size-4" /> Reconocimiento</p>
            <h2 className="mt-2 text-3xl sm:text-4xl">Empresa Promotora de Bienestar 2026</h2>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-gris-600">{t["bienestar.texto"]}</p>
            <BotonEnlace href="/bienestar" variante="contorno" className="mt-6">Conocer el reconocimiento</BotonEnlace>
          </div>
        </div>
      </Seccion>

      {/* Cómo funciona */}
      <Seccion id="como-funciona" fondo="gris" eyebrow="Para candidatos" titulo="Postúlese en menos de 3 minutos"
        accion={<BotonEnlace href="/cuenta/registro" variante="primario">Crear mi cuenta</BotonEnlace>}>
        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {pasosCandidato.map((p, i) => (
            <li key={p.titulo} className="rounded-2xl bg-white p-6 ring-1 ring-gris-200">
              <span className="inline-flex size-10 items-center justify-center rounded-full bg-navy text-lg font-bold text-white" aria-hidden>{i + 1}</span>
              <h3 className="mt-4 text-lg">{p.titulo}</h3>
              <p className="mt-2 text-sm leading-relaxed text-gris-600">{p.texto}</p>
            </li>
          ))}
        </ol>
      </Seccion>

      {/* Testimonios */}
      <Seccion id="testimonios" eyebrow="Clientes" titulo="Organizaciones que confían en Maslow"
        accion={<Link href="/clientes" className="inline-flex items-center gap-1 font-semibold text-navy-600">Ver todos <ArrowRight aria-hidden className="size-4" /></Link>}>
        <ul className="grid gap-5 lg:grid-cols-3">
          {testimonios.slice(0, 3).map((x) => (
            <li key={x.empresa}>
              <figure className="flex h-full flex-col rounded-2xl bg-white p-6 shadow-tarjeta ring-1 ring-gris-200">
                <Quote aria-hidden className="size-8 text-cian" />
                <blockquote className="mt-3 flex-1 leading-relaxed text-gris-700">“{x.cita}”</blockquote>
                <figcaption className="mt-5 border-t border-gris-200 pt-4">
                  <p className="font-semibold text-navy">{x.empresa}</p>
                  <p className="text-sm text-gris-500">{x.servicio}</p>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </Seccion>

      {/* Blog */}
      {articulos.length > 0 && (
        <Seccion id="blog" fondo="gris" eyebrow="Blog" titulo="Artículos recientes"
          accion={<Link href="/blog" className="inline-flex items-center gap-1 font-semibold text-navy-600">Ver el blog <ArrowRight aria-hidden className="size-4" /></Link>}>
          <ul className="grid gap-5 md:grid-cols-3">
            {articulos.map((a) => (
              <li key={a.slug}>
                <article className="group relative h-full rounded-2xl bg-white p-6 ring-1 ring-gris-200 hover:ring-azul/40">
                  {a.publicado_at && <p className="text-sm text-gris-500"><time dateTime={a.publicado_at}>{formatearFecha(a.publicado_at)}</time></p>}
                  <h3 className="mt-2 text-lg leading-snug">
                    <Link href={`/blog/${a.slug}`} className="text-navy no-underline after:absolute after:inset-0 group-hover:underline">{a.titulo}</Link>
                  </h3>
                  <p className="mt-2 line-clamp-3 text-sm text-gris-600">{a.resumen}</p>
                </article>
              </li>
            ))}
          </ul>
        </Seccion>
      )}

      {/* Llamada final */}
      <section className="sobre-oscuro relative overflow-hidden bg-noche py-16">
        <Panal className="text-cian" opacidad={0.1} />
        <div className="contenedor relative flex flex-col items-start gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-3xl text-white">¿Su organización necesita talento?</h2>
            <p className="mt-2 text-lg text-plata">Cuéntenos su necesidad y un asesor se pondrá en contacto con usted.</p>
          </div>
          <BotonEnlace href="/contacto" variante="acento" tamano="lg">Solicitar cotización</BotonEnlace>
        </div>
      </section>
    </>
  );
}
