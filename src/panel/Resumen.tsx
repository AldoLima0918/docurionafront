import { Link } from "react-router-dom";
import { useQueries } from "@tanstack/react-query";
import { ArrowRight, ExternalLink, Plus } from "lucide-react";
import { Cargando, Fallo } from "@/componentes/comunes";
import { admin, type Registro } from "@/lib/api";
import { fechaLarga, hoy } from "@/lib/formato";
import { SECCIONES } from "./secciones";
import { CabeceraPanel, tarjeta } from "./ui";
import { prefijo, t } from "@/lib/idioma";

export function Resumen({ usuario }: { usuario: string }) {
  const consultas = useQueries({ queries: SECCIONES.map((s) => ({ queryKey: ["admin", s.ruta], queryFn: () => admin.listar(s.ruta) })) });
  const error = consultas.find((c) => c.error && !c.data)?.error;
  if (error) return <Fallo error={error} reintentar={() => consultas.forEach((c) => c.refetch())} />;
  if (consultas.some((c) => !c.data)) return <Cargando />;
  const datos = SECCIONES.map((seccion, i) => ({ seccion, filas: consultas[i].data as Registro[] }));
  const borradores = datos.flatMap(({ seccion, filas }) => (seccion.publica ? filas.filter((f) => !f.publicado).map((f) => ({ seccion, f })) : []));
  const proximas = datos[0].filas.filter((f) => f.publicado && f.fecha_inicio && String(f.fecha_inicio) >= hoy()).sort((a, b) => String(a.fecha_inicio).localeCompare(String(b.fecha_inicio))).slice(0, 5);
  const fila = "flex items-center justify-between gap-4 px-6 py-3.5 transition-colors hover:bg-bruma";
  return (
    <>
      <section className="sobre-marino relative isolate mb-6 overflow-hidden rounded-3xl bg-marino text-white">
        <img src="/images/panel.webp" alt="" className="absolute inset-y-0 right-0 -z-20 h-full w-full object-cover object-[50%_12%] md:w-3/5" />
        <div className="absolute inset-0 -z-10 bg-marino/85 md:bg-transparent md:bg-linear-to-r md:from-marino md:from-40% md:to-marino/20" />
        <div className="max-w-xl p-7 sm:p-10 [&_h1]:text-white [&_p]:text-white">
          <CabeceraPanel titulo={t("Hola, {0}", usuario)} texto={t("Desde aquí actualizas todo el sitio del Consejo.")} />
          <div className="flex flex-wrap gap-3">
            <Link to="formacion/nuevo" className="boton bg-white text-marino hover:bg-celeste"><Plus className="size-5" aria-hidden="true" />{t("Nueva formación")}</Link>
            <Link to="publicaciones/nuevo" className="boton border border-white/70 text-white hover:bg-white/15"><Plus className="size-5" aria-hidden="true" />{t("Nueva noticia")}</Link>
          </div>
        </div>
      </section>
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {datos.map(({ seccion: s, filas }) => (
          <li key={s.ruta}>
            <Link to={s.ruta} className={`${tarjeta} group flex h-full flex-col p-5 transition hover:border-marino/40 hover:shadow-md`}>
              <span className="flex items-center justify-between"><span className="grid size-11 place-items-center rounded-xl bg-bruma text-marino transition-colors group-hover:bg-marino group-hover:text-white"><s.Icono className="size-5" aria-hidden="true" /></span><ArrowRight className="size-5 text-gris transition-transform group-hover:translate-x-1" aria-hidden="true" /></span>
              <span className="mt-4 text-gris">{s.titulo}</span>
              <span className="font-titulo text-4xl font-semibold text-marino">{filas.length}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
        <section className={`${tarjeta} overflow-hidden`}>
          <h2 className="px-6 pb-4 pt-6 text-2xl text-marino">{t("Próximos inicios")}</h2>
          {proximas.length ? <ul className="divide-y divide-linea border-t border-linea">{proximas.map((f) => <li key={f.id}><Link to={`formacion/${f.id}`} className={fila}><span className="min-w-0"><span className="block font-bold leading-snug">{String(f.titulo)}</span><span className="text-gris">{fechaLarga(String(f.fecha_inicio))}</span></span><ArrowRight className="size-5 shrink-0 text-gris" aria-hidden="true" /></Link></li>)}</ul>
            : <p className="px-6 pb-6 text-gris">{t("No hay programas publicados con fecha próxima.")}</p>}
        </section>
        <section className={`${tarjeta} overflow-hidden`}>
          <h2 className="px-6 pb-4 pt-6 text-2xl text-marino">{t("Borradores por publicar")}</h2>
          {borradores.length ? <ul className="divide-y divide-linea border-t border-linea">{borradores.slice(0, 5).map(({ seccion: s, f }) => <li key={`${s.ruta}-${f.id}`}><Link to={`${s.ruta}/${f.id}`} className={fila}><span className="min-w-0"><span className="block font-bold leading-snug">{String(f[s.principal])}</span><span className="text-gris">{s.titulo}</span></span><ArrowRight className="size-5 shrink-0 text-gris" aria-hidden="true" /></Link></li>)}</ul>
            : <p className="px-6 pb-6 text-gris">{t("Todo lo que creaste ya está publicado.")}</p>}
          {borradores.length > 5 && <p className="border-t border-linea px-6 py-3 text-gris">{t("Y {0} más.", borradores.length - 5)}</p>}
        </section>
      </div>
      <a href={prefijo || "/"} target="_blank" rel="noopener noreferrer" className="enlace mt-6 inline-flex min-h-11 items-center gap-2"><ExternalLink className="size-5" aria-hidden="true" />{t("Abrir el sitio público")}</a>
    </>
  );
}
