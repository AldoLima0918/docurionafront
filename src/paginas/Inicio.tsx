import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { CurvaSesion } from "@/componentes/CurvaSesion";
import { agruparPorPais, MapaEspecialistas } from "@/componentes/MapaEspecialistas";
import { SesionViva } from "@/componentes/SesionViva";
import { Cargando, Fallo, Titulo } from "@/componentes/comunes";
import { metaPublicacion, Portada, TarjetaAlbum, TarjetaFormacion } from "@/componentes/tarjetas";
import { publica, urlArchivo } from "@/lib/api";
import { terminado } from "@/lib/formato";
import { useSitio } from "@/lib/sitio";
import { lineas } from "@/config/consejo";
import { t } from "@/lib/idioma";

function Ver({ a, children }: { a: string; children: string }) {
  return <Link to={a} className="inline-flex min-h-11 items-center gap-2 font-bold underline-offset-4 hover:underline">{children}<ArrowRight className="size-5" aria-hidden="true" /></Link>;
}

function SeccionFormacion() {
  const { correo } = useSitio();
  const { data, error, refetch, isPending } = useQuery({ queryKey: ["formacion"], queryFn: publica.formacion });
  const vigentes = (data ?? []).filter((f) => !terminado(f)).slice(0, 3);
  return (
    <section aria-labelledby="t-formacion">
      <div className="caja pb-20 pt-10 lg:pb-28 lg:pt-14">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2 text-marino">
          <h2 id="t-formacion" className="titulo-1 max-w-3xl">{t("Cursos, diplomados y maestrías")}</h2>
          {vigentes.length > 0 && <Ver a="/formacion">{t("Ver toda la oferta")}</Ver>}
        </div>
        {isPending ? <Cargando /> : error ? <div className="mt-8"><Fallo error={error} reintentar={refetch} /></div> : vigentes.length ? (
          <div className="aparece mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">{vigentes.map((f) => <TarjetaFormacion key={f.id} f={f} nivel="h3" />)}</div>
        ) : (
          <p className="mt-5 max-w-2xl text-xl">{t("Las próximas convocatorias se anunciarán aquí. Para consultas, escribe a:")}{" "}<a className="enlace" href={`mailto:${correo}`}>{correo}</a></p>
        )}
      </div>
    </section>
  );
}

function SeccionPublicaciones() {
  const { data, error, refetch, isPending } = useQuery({ queryKey: ["publicaciones"], queryFn: publica.publicaciones });
  const [primera, ...resto] = data ?? [];
  if (data && !primera) return null;
  return (
    <section aria-labelledby="t-publicaciones">
      <div className="caja seccion">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2 text-marino">
          <h2 id="t-publicaciones" className="titulo-1">{t("Noticias y publicaciones")}</h2>
          <Ver a="/publicaciones">{t("Ver todas")}</Ver>
        </div>
        {isPending ? <Cargando /> : error ? <div className="mt-8"><Fallo error={error} reintentar={refetch} /></div> : (
          <div className="aparece mt-10 grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-14">
            <article className="group relative">
              <Portada p={primera} />
              <p className="mt-5 text-gris">{metaPublicacion(primera)}</p>
              <h3 className="mt-1 text-3xl text-marino lg:text-4xl"><Link to={`/publicaciones/${primera.slug}`} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline">{primera.titulo}</Link></h3>
              <p className="mt-3 line-clamp-3">{primera.resumen}</p>
            </article>
            <ul className="divide-y divide-celeste border-y border-celeste">
              {resto.slice(0, 4).map((p) => (
                <li key={p.id} className="group relative grid grid-cols-[6.5rem_1fr] items-center gap-5 py-5 sm:grid-cols-[8.5rem_1fr]">
                  <Portada p={p} />
                  <div><p className="text-base text-gris">{metaPublicacion(p)}</p>
                  <h3 className="mt-1 text-xl text-marino"><Link to={`/publicaciones/${p.slug}`} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline">{p.titulo}</Link></h3></div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}

function SeccionMiembros() {
  const { data } = useQuery({ queryKey: ["miembros"], queryFn: publica.miembros });
  if (!data?.length) return null;
  const paises = agruparPorPais(data).length;
  return (
    <section className="sobre-marino bg-marino text-white" aria-labelledby="t-miembros">
      <div className="caja seccion">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
          <h2 id="t-miembros" className="titulo-1">{data.length === 1 ? t("{0} especialista", data.length) : paises === 1 ? t("{0} especialistas de {1} país", data.length, paises) : t("{0} especialistas de {1} países", data.length, paises)}</h2>
          <Ver a="/consejo">{t("Conocer el Consejo")}</Ver>
        </div>
        <MapaEspecialistas miembros={data} />
      </div>
    </section>
  );
}

function SeccionGaleria() {
  const { data } = useQuery({ queryKey: ["albumes"], queryFn: publica.albumes });
  if (!data?.length) return null;
  return (
    <section aria-labelledby="t-galeria">
      <div className="caja seccion">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2 text-marino">
          <h2 id="t-galeria" className="titulo-1">{t("Galería")}</h2>
          <Ver a="/galeria">{t("Ver todos los álbumes")}</Ver>
        </div>
        <div className="aparece mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">{data.slice(0, 3).map((a) => <TarjetaAlbum key={a.id} a={a} nivel="h3" />)}</div>
      </div>
    </section>
  );
}

export default function Inicio() {
  const sitio = useSitio();
  return (
    <>
      <Titulo />
      <section className="sobre-marino relative isolate flex flex-col overflow-hidden bg-marino text-white after:absolute after:inset-x-0 after:-bottom-px after:h-[3px] after:bg-white lg:min-h-[min(52rem,calc(100svh-5rem))]">
        <div className="relative -z-10 h-64 overflow-hidden sm:h-80 lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[54%] lg:mask-[linear-gradient(to_right,transparent,#000_4px)]">
          <img src={sitio.id_portada ? urlArchivo(sitio.id_portada) : "/images/portada.webp"} alt="" fetchPriority="high" className="entra-foto size-full object-cover object-[50%_25%]" />
          <div className="absolute -inset-px bg-linear-to-t from-marino from-2% to-transparent to-45% lg:bg-linear-to-r" />
        </div>
        <div className="caja flex flex-1 flex-col justify-center pb-16 pt-6 sm:pb-24 lg:pb-10 lg:pt-14">
          <h1 className="entra-texto max-w-2xl text-[clamp(2.75rem,6.4vw,5.5rem)] leading-[.98] tracking-[-.02em]">{sitio.portada_titulo}</h1>
          <p className="entra-texto mt-6 max-w-xl text-xl text-white/90 [animation-delay:.12s] lg:text-2xl lg:leading-normal">{sitio.portada_texto}</p>
          <div className="entra-texto mt-9 flex flex-wrap gap-3 [animation-delay:.24s]">
            <Link to="/formacion" className="boton boton-siac min-h-14 px-7 text-xl">{t("Ver formación")}</Link>
            <Link to="/consejo" className="boton min-h-14 border-[1.5px] border-white/70 px-7 text-xl hover:bg-white hover:text-marino">{t("Conocer el Consejo")}</Link>
          </div>
        </div>
        <CurvaSesion />
      </section>
      <SeccionFormacion />
      <div className="grid lg:grid-cols-2">
        <img src="/images/corazon.webp" alt="" loading="lazy" className="h-72 w-full object-cover sm:h-96 lg:h-full" />
        <section className="bg-siac px-[clamp(1.25rem,6vw,5.5rem)] py-16 text-white lg:py-28">
          <h2 className="titulo-1">{t("Misión")}</h2>{lineas(sitio.mision).map((p) => <p key={p} className="mt-6 max-w-xl text-xl leading-relaxed">{p}</p>)}
        </section>
        <section className="bg-celeste px-[clamp(1.25rem,6vw,5.5rem)] py-16 text-marino-hondo max-lg:order-1 lg:py-28">
          <h2 className="titulo-1 text-marino">{t("Visión")}</h2>{lineas(sitio.vision).map((v) => <p key={v} className="mt-6 max-w-xl text-xl leading-relaxed">{v}</p>)}
        </section>
        <img src="/images/congreso.webp" alt="" loading="lazy" className="h-72 w-full object-cover object-bottom sm:h-96 lg:h-full" />
      </div>
      <SeccionPublicaciones />
      <SeccionMiembros />
      <SeccionGaleria />
      <SesionViva />
      <section className="bg-siac text-white" aria-labelledby="t-contacto">
        <div className="caja flex flex-wrap items-center justify-between gap-x-12 gap-y-8 py-16 lg:py-20">
          <div className="max-w-2xl"><h2 id="t-contacto" className="titulo-1">{t("Súmate al Consejo")}</h2><p className="mt-4 text-xl">{t("Escríbenos por consultas sobre formación, webinars o para ser parte del Consejo.")}</p></div>
          <a href={`mailto:${sitio.correo}`} className="boton min-h-14 bg-white px-7 text-xl text-siac-hondo outline-white hover:bg-celeste">{t("Escribir al Consejo")}</a>
        </div>
      </section>
    </>
  );
}
