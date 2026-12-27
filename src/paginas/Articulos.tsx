import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { Cargando, Encabezado, EstadoDetalle, Fallo, Prosa, Titulo } from "@/componentes/comunes";
import { Traducido } from "@/componentes/idioma";
import { Buscador, MarcoSiac, nombreTema, rejilla, TarjetaArticulo } from "@/componentes/siac";
import { publica, urlArchivo } from "@/lib/api";
import { fechaLarga, sinTildes } from "@/lib/formato";
import { local, t } from "@/lib/idioma";

const POR_VEZ = 18;
export default function Articulos() {
  const [parametros, setParametros] = useSearchParams();
  const tema = parametros.get("tema") ?? "";
  const busca = parametros.get("busca") ?? "";
  const filtro = `${tema}|${busca}`;
  const [ver, setVer] = useState({ filtro, n: POR_VEZ });
  const n = ver.filtro === filtro ? ver.n : POR_VEZ;
  const cambiar = (k: string, v: string) => setParametros((p) => { if (v) p.set(k, v); else p.delete(k); return p; }, { replace: true });
  const { data, error, refetch } = useQuery({ queryKey: ["articulos"], queryFn: publica.articulos });
  const temas = [...new Map((data ?? []).flatMap((a) => a.temas.map((x) => [x, nombreTema(a, x)] as const)))].sort((a, b) => a[1].localeCompare(b[1], local));
  const nombre = temas.find(([x]) => x === tema)?.[1] ?? tema;
  const palabras = sinTildes(busca).split(/\s+/).filter(Boolean);
  const lista = (data ?? []).filter((a) => {
    const texto = sinTildes(`${a.titulo} ${a.autor} ${a.resumen}`);
    return (!tema || a.temas.includes(tema)) && palabras.every((x) => texto.includes(x));
  });
  return (
    <>
      <Titulo>{nombre || t("Artículos y webinars de la SIAC")}</Titulo>
      <Encabezado titulo={nombre || t("Artículos y webinars")} imagen="/images/pulmon.webp">{t("Editoriales, guías, webinars y novedades de la Sociedad Interamericana de Cardiología y sus consejos.")}</Encabezado>
      <MarcoSiac>
        <div className="mb-8 flex flex-wrap gap-4">
          <Buscador valor={busca} cambiar={(v) => cambiar("busca", v)} texto={t("Título, autor o tema")} />
          <select aria-label={t("Tema")} value={tema} onChange={(e) => cambiar("tema", e.target.value)} className="min-h-12 w-full rounded-lg border-[1.5px] border-borde bg-white px-3 sm:w-auto sm:max-w-sm">
            <option value="">{t("Todos los temas")}</option>
            {tema && !temas.some(([x]) => x === tema) && <option value={tema}>{tema}</option>}
            {temas.map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
          </select>
        </div>
        {error && !data ? <Fallo error={error} reintentar={refetch} /> : !data ? <Cargando /> : lista.length ? (
          <>
            <p role="status" className="mb-6 text-gris">{t(lista.length === 1 ? "{0} resultado" : "{0} resultados", lista.length)}</p>
            <ul className={rejilla}>{lista.slice(0, n).map((a) => <li key={a.id}><TarjetaArticulo a={a} /></li>)}</ul>
            {lista.length > n && <button type="button" className="boton boton-linea mt-10" onClick={() => setVer({ filtro, n: n + POR_VEZ })}>{t("Ver más")}</button>}
          </>
        ) : (
          <div className="py-10">
            <p className="font-titulo text-2xl font-semibold text-marino">{t("Nada coincide con tu búsqueda")}</p>
            <button type="button" className="boton boton-linea mt-5" onClick={() => setParametros({}, { replace: true })}>{t("Ver todos los artículos")}</button>
          </div>
        )}
      </MarcoSiac>
    </>
  );
}

export function ArticuloDetalle() {
  const { slug = "" } = useParams();
  const { data: a, error, refetch } = useQuery({ queryKey: ["articulos", slug], queryFn: () => publica.articuloDetalle(slug) });
  if (!a) return <EstadoDetalle error={error} reintentar={refetch} volver={{ a: "/siac/articulos", texto: t("Ver los artículos") }} />;
  return (
    <article className="mx-auto w-full max-w-3xl px-5 py-10 lg:py-14">
      <Titulo>{a.titulo}</Titulo>
      <Link to="/siac/articulos" className="inline-flex min-h-11 items-center gap-2 font-bold text-marino underline-offset-4 hover:underline"><ArrowLeft className="size-5" aria-hidden="true" />{t("Artículos y webinars")}</Link>
      <h1 className="titulo-2 mt-5 text-marino">{a.titulo}</h1>
      <p className="mt-4 text-gris">{[a.autor, fechaLarga(a.fecha)].filter(Boolean).join(" · ")}</p>
      {a.temas.length > 0 && <ul className="mt-4 flex flex-wrap gap-2">{a.temas.map((x) => <li key={x}><Link to={`/siac/articulos?tema=${encodeURIComponent(x)}`} className="inline-block rounded-lg bg-bruma px-3 py-1.5 text-base font-medium text-marino hover:bg-celeste">{nombreTema(a, x)}</Link></li>)}</ul>}
      {a.id_imagen && <img src={urlArchivo(a.id_imagen)} alt="" className="mt-8 w-full rounded-2xl" />}
      <Traducido ficha={a} className="mt-10"><Prosa html={a.contenido} /></Traducido>
    </article>
  );
}
