import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { Cargando, Encabezado, Enlazado, EstadoDetalle, Fallo, Filtro, Prosa, Titulo } from "@/componentes/comunes";
import { MarcoSiac } from "@/componentes/siac";
import { publica, urlArchivo, type Evento } from "@/lib/api";
import { fechaLarga, yaPaso } from "@/lib/formato";

const pasado = (e: Evento) => yaPaso(e.fecha_fin ?? e.fecha_inicio);
const fechas = (e: Evento) => (e.fecha_fin ? `Del ${fechaLarga(e.fecha_inicio)} al ${fechaLarga(e.fecha_fin)}` : fechaLarga(e.fecha_inicio));
const mes = new Intl.DateTimeFormat("es", { month: "short", timeZone: "UTC" });

export default function Calendario() {
  const { data, error, refetch } = useQuery({ queryKey: ["eventos"], queryFn: publica.eventos });
  const [vista, setVista] = useState<"proximos" | "pasados">("proximos");
  // Llegan del más reciente al más antiguo; los próximos se leen al revés.
  const lista = vista === "pasados" ? (data ?? []).filter(pasado) : (data ?? []).filter((e) => !pasado(e)).reverse();
  return (
    <>
      <Titulo>Calendario científico</Titulo>
      <Encabezado titulo="Calendario científico" imagen="/images/congreso.webp">Congresos, webinars y encuentros de la SIAC y sus sociedades.</Encabezado>
      <MarcoSiac>
        <Filtro nombre="Eventos" valor={vista} cambiar={setVista} opciones={[{ valor: "proximos", texto: "Próximos" }, { valor: "pasados", texto: "Realizados" }]} />
        {error && !data ? <div className="mt-8"><Fallo error={error} reintentar={refetch} /></div> : !data ? <Cargando /> : lista.length ? (
          <ul className="mt-6 divide-y divide-linea">
            {lista.map((e) => (
              <li key={e.id} className="group relative flex gap-5 py-6 sm:gap-7">
                <p aria-hidden="true" className={`grid size-20 shrink-0 content-center rounded-2xl text-center leading-none text-white ${vista === "pasados" ? "bg-gris" : "bg-siac"}`}><span className="font-titulo text-4xl font-semibold">{Number(e.fecha_inicio.slice(8))}</span><span className="mt-1 text-base">{mes.format(new Date(`${e.fecha_inicio}T00:00:00Z`))}</span></p>
                <div>
                  <h2 className="text-2xl text-marino"><Link to={`/siac/calendario/${e.slug}`} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline">{e.titulo}</Link></h2>
                  <p className="mt-1.5 text-gris">{[fechas(e), e.lugar].filter(Boolean).join(" · ")}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : <p className="py-12 text-gris">{vista === "pasados" ? "Todavía no hay eventos realizados." : "No hay eventos próximos por ahora."}</p>}
      </MarcoSiac>
    </>
  );
}

export function EventoDetalle() {
  const { slug = "" } = useParams();
  const { data: e, error, refetch } = useQuery({ queryKey: ["eventos", slug], queryFn: () => publica.eventoDetalle(slug) });
  if (!e) return <EstadoDetalle error={error} reintentar={refetch} volver={{ a: "/siac/calendario", texto: "Ver el calendario" }} />;
  return (
    <article className="mx-auto w-full max-w-3xl px-5 py-10 lg:py-14">
      <Titulo>{e.titulo}</Titulo>
      <Link to="/siac/calendario" className="inline-flex min-h-11 items-center gap-2 font-bold text-marino underline-offset-4 hover:underline"><ArrowLeft className="size-5" aria-hidden="true" />Calendario científico</Link>
      <h1 className="titulo-2 mt-5 text-marino">{e.titulo}</h1>
      <p className="mt-4 text-xl font-bold">{fechas(e)}</p>
      {(e.lugar || e.tipo) && <p className="mt-1 text-gris">{[e.tipo, e.lugar].filter(Boolean).join(" · ")}</p>}
      {e.url && !pasado(e) && <Enlazado url={e.url} className="boton boton-siac mt-6">Más información</Enlazado>}
      {e.id_imagen && <img src={urlArchivo(e.id_imagen)} alt="" className="mt-8 w-full rounded-2xl" />}
      {e.contenido && <div className="mt-10"><Prosa html={e.contenido} /></div>}
    </article>
  );
}
