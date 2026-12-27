import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { Cargando, Encabezado, Fallo, Filtro, Titulo } from "@/componentes/comunes";
import { FilaPublicacion } from "@/componentes/tarjetas";
import { publica } from "@/lib/api";
import { sinTildes } from "@/lib/formato";

const OPCIONES = [{ valor: "", texto: "Todo" }, { valor: "noticia", texto: "Noticias" }, { valor: "editorial", texto: "Editoriales" }, { valor: "webinar", texto: "Webinars" }];

export default function Publicaciones() {
  const [parametros, setParametros] = useSearchParams();
  const tipo = parametros.get("tipo") ?? "";
  const busca = parametros.get("busca") ?? "";
  const cambiar = (k: string, v: string) => setParametros((p) => { if (v) p.set(k, v); else p.delete(k); return p; }, { replace: true });
  const { data, error, refetch, isPending } = useQuery({ queryKey: ["publicaciones"], queryFn: publica.publicaciones });
  const palabras = sinTildes(busca).split(/\s+/).filter(Boolean);
  const lista = (data ?? []).filter((p) => {
    const texto = sinTildes(`${p.titulo} ${p.autor} ${p.resumen}`);
    return (!tipo || p.tipo === tipo) && palabras.every((x) => texto.includes(x));
  });
  return (
    <>
      <Titulo>Noticias y publicaciones</Titulo>
      <Encabezado titulo="Noticias y publicaciones" imagen="/images/pulmon.webp">Novedades del Consejo, editoriales y webinars sobre ejercicio, rehabilitación y salud cardiovascular.</Encabezado>
      <div className="caja py-12 lg:py-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Filtro nombre="Tipo de publicación" valor={tipo} cambiar={(v) => cambiar("tipo", v)} opciones={OPCIONES} />
          <label className="relative w-full sm:w-80">
            <span className="sr-only">Buscar por título, autor o tema</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-gris" aria-hidden="true" />
            <input type="search" value={busca} onChange={(e) => cambiar("busca", e.target.value)} placeholder="Título, autor o tema" className="min-h-11 w-full rounded-lg border-[1.5px] border-linea pl-11 pr-3 placeholder:text-gris" />
          </label>
        </div>
        {isPending ? <Cargando /> : error ? <div className="mt-8"><Fallo error={error} reintentar={refetch} /></div> : lista.length ? (
          <div className="mt-6 divide-y divide-linea">{lista.map((p) => <FilaPublicacion key={p.id} p={p} />)}</div>
        ) : (
          <div className="py-16">
            <p className="font-titulo text-2xl font-semibold text-marino">{data.length ? "Nada coincide con tu búsqueda" : "Todavía no hay publicaciones"}</p>
            {data.length > 0 && <button type="button" className="boton boton-linea mt-5" onClick={() => setParametros({}, { replace: true })}>Ver todas las publicaciones</button>}
          </div>
        )}
      </div>
    </>
  );
}
