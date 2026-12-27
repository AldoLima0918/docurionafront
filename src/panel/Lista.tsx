import { useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { Cargando, Fallo } from "@/componentes/comunes";
import { admin, urlArchivo, type Foto, type Registro } from "@/lib/api";
import { iniciales, sinTildes } from "@/lib/formato";
import type { Seccion } from "./secciones";
import { Aviso, CabeceraPanel, entrada, Estado, icono, tarjeta } from "./ui";
import { prefijo, t } from "@/lib/idioma";

function Miniatura({ seccion, d }: { seccion: Seccion; d: Registro }) {
  const imagen = (d.id_imagen ?? (d.fotos as Foto[] | undefined)?.[0]?.id_imagen) as string | undefined;
  const forma = seccion.publica ? "h-16 w-24 rounded-xl" : "size-14 rounded-full";
  if (imagen) return <img src={urlArchivo(imagen)} alt="" loading="lazy" className={`${forma} shrink-0 object-cover`} />;
  return <span className={`${forma} grid shrink-0 place-items-center bg-bruma font-bold text-marino`} aria-hidden="true">{seccion.publica || !seccion.campos.some((c) => c.tipo === "imagen") ? <seccion.Icono className="size-6" /> : iniciales(String(d[seccion.principal]))}</span>;
}

const POR_VEZ = 50;
export function Lista({ seccion }: { seccion: Seccion }) {
  const { data, error, refetch, isPending } = useQuery({ queryKey: ["admin", seccion.ruta], queryFn: () => admin.listar(seccion.ruta) });
  const aviso = (useLocation().state as { aviso?: string } | null)?.aviso;
  const consultas = useQueryClient();
  const dialogo = useRef<HTMLDialogElement>(null);
  const [aBorrar, setABorrar] = useState<Registro | null>(null);
  const [falla, setFalla] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [grupo, setGrupo] = useState(t("Todos"));
  const [tope, setTope] = useState(POR_VEZ);

  const eliminar = async () => {
    if (!aBorrar) return;
    try {
      await admin.eliminar(seccion.ruta, aBorrar.id);
      dialogo.current?.close();
      await consultas.invalidateQueries();
    } catch (e) { setFalla((e as Error).message); }
  };
  const filas = data ?? [];
  const grupos = [{ texto: t("Todos"), es: () => true }, ...seccion.grupos, ...(seccion.publica ? [{ texto: t("Borradores"), es: (d: Registro) => !d.publicado }] : [])]
    .map((g) => ({ ...g, total: filas.filter(g.es).length }));
  const activo = grupos.find((g) => g.texto === grupo) ?? grupos[0];
  const buscado = sinTildes(busqueda.trim());
  const visibles = filas.filter((d) => activo.es(d) && sinTildes(`${d[seccion.principal]} ${seccion.detalle(d)}`).includes(buscado));

  return (
    <>
      <CabeceraPanel titulo={seccion.titulo} texto={seccion.descripcion}><Link to="nuevo" className="boton boton-siac"><Plus className="size-5" aria-hidden="true" />{seccion.nuevo}</Link></CabeceraPanel>
      {aviso && <div className="mb-5"><Aviso tipo="bien">{aviso}</Aviso></div>}
      {isPending ? <Cargando /> : error && !data ? <Fallo error={error} reintentar={refetch} /> : filas.length === 0 ? (
        <div className={`${tarjeta} px-6 py-14 text-center`}>
          <seccion.Icono className="mx-auto size-9 text-marino" aria-hidden="true" />
          <p className="mt-3 text-gris">{t("Todavía no hay contenido en esta sección.")}</p>
        </div>
      ) : (
        <>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div role="group" aria-label={t("Mostrar")} className="flex flex-wrap gap-2">
              {grupos.map((g) => (
                <button key={g.texto} type="button" aria-pressed={g === activo} onClick={() => setGrupo(g.texto)} className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-3.5 font-medium transition-colors ${g === activo ? "border-marino bg-marino text-white" : "border-linea bg-white text-marino hover:border-marino"}`}>
                  {g.texto}<span className={`text-base ${g === activo ? "text-celeste" : "text-gris"}`}>{g.total}</span>
                </button>
              ))}
            </div>
            <label className="relative w-full sm:w-72"><span className="sr-only">{t("Buscar")}</span><Search className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-gris" aria-hidden="true" /><input type="search" placeholder={t("Buscar")} value={busqueda} onChange={(e) => setBusqueda(e.target.value)} className={`${entrada} pl-11`} /></label>
          </div>
          {visibles.length === 0 ? <p role="status" className={`${tarjeta} px-6 py-12 text-center text-gris`}>{t("Nada coincide con lo que buscas.")}</p> : (
            <ul className={`${tarjeta} divide-y divide-linea overflow-hidden`}>
              {visibles.slice(0, tope).map((d) => {
                const nombre = String(d[seccion.principal]);
                return (
                  <li key={d.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3.5 transition-colors hover:bg-bruma/50 sm:px-5">
                    <Miniatura seccion={seccion} d={d} />
                    <div className="min-w-40 flex-1">
                      <Link to={String(d.id)} className="font-bold leading-snug text-marino hover:underline">{nombre}</Link>
                      <p className="text-base text-gris">{seccion.detalle(d)}</p>
                    </div>
                    <div className="flex w-full items-center justify-between gap-3 sm:w-auto">
                      {seccion.publica ? <Estado publicado={d.publicado === true} /> : <span />}
                      <div className="flex">
                        {seccion.publica && d.publicado === true && <a href={`${prefijo}${seccion.publica}/${d.slug}`} target="_blank" rel="noopener noreferrer" className={icono} aria-label={t("Ver «{0}» en el sitio", nombre)} title={t("Ver en el sitio")}><ExternalLink className="size-5" /></a>}
                        <Link to={String(d.id)} className={icono} aria-label={t("Editar «{0}»", nombre)} title={t("Editar")}><Pencil className="size-5" /></Link>
                        <button type="button" className={`${icono} hover:bg-red-50 hover:text-red-700`} aria-label={t("Eliminar «{0}»", nombre)} title={t("Eliminar")} onClick={() => { setFalla(""); setABorrar(d); dialogo.current?.showModal(); }}><Trash2 className="size-5" /></button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          {visibles.length > tope && <button type="button" className="boton boton-linea mt-5" onClick={() => setTope(tope + POR_VEZ)}>{t("Ver más ({0} restantes)", visibles.length - tope)}</button>}
        </>
      )}
      <dialog ref={dialogo} aria-labelledby="t-eliminar" className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl p-7 text-tinta backdrop:bg-marino-hondo/60">
        <h2 id="t-eliminar" className="text-2xl text-marino">{t("¿Eliminar definitivamente?")}</h2>
        <p className="mt-3 font-bold">{aBorrar && String(aBorrar[seccion.principal])}</p>
        <p className="mt-2">{seccion.publica ? t("Dejará de verse en el sitio y no se podrá recuperar. Para ocultarlo, edítalo y guárdalo como borrador.") : t("No se podrá recuperar.")}</p>
        {falla && <div className="mt-3"><Aviso tipo="mal">{falla}</Aviso></div>}
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" autoFocus className="boton boton-linea" onClick={() => dialogo.current?.close()}>{t("Cancelar")}</button>
          <button type="button" className="boton bg-red-700 text-white hover:bg-red-800" onClick={eliminar}>{t("Eliminar")}</button>
        </div>
      </dialog>
    </>
  );
}
