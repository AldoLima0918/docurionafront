import { useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpenText, MessageSquareText, Plus, Trash2 } from "lucide-react";
import { Cargando, Fallo } from "@/componentes/comunes";
import { admin, type Consulta } from "@/lib/api";
import { fechaLarga } from "@/lib/formato";
import { Aviso, CabeceraPanel, entrada, icono, tarjeta, ZonaArchivos } from "./ui";
import { t } from "@/lib/idioma";

const RESULTADOS: Record<Consulta["resultado"], { texto: string; clase: string }> = {
  respondida: { texto: t("Respondida"), clase: "bg-siac/10 text-siac-hondo" },
  sugerencias: { texto: t("Mostró opciones"), clase: "bg-bruma text-marino" },
  sin_respuesta: { texto: t("Sin respuesta"), clase: "bg-amber-100 text-amber-900" },
  urgencia: { texto: t("Aviso de urgencia"), clase: "bg-red-50 text-red-800" },
};
const FILTROS = [
  { texto: t("Todas"), es: () => true },
  { texto: t("Por mejorar"), es: (c: Consulta) => c.resultado === "sin_respuesta" || c.resultado === "sugerencias" },
  { texto: t("Urgencias"), es: (c: Consulta) => c.resultado === "urgencia" },
];

export function Consultas() {
  const { data, error, refetch } = useQuery({ queryKey: ["admin", "consultas"], queryFn: admin.consultas });
  const cache = useQueryClient();
  const [filtro, setFiltro] = useState(FILTROS[0]);
  const [falla, setFalla] = useState("");
  if (error && !data) return <Fallo error={error} reintentar={refetch} />;
  if (!data) return <Cargando />;
  const eliminar = async (id: number) => {
    setFalla("");
    try { await admin.eliminar("consultas", id); await cache.invalidateQueries({ queryKey: ["admin", "consultas"] }); }
    catch (e) { setFalla((e as Error).message); }
  };
  const visibles = data.consultas.filter(filtro.es);
  return (
    <>
      <CabeceraPanel titulo={t("Consultas al asistente")} texto={t("Lo que la gente escribe en el chat, sin datos de quién pregunta. Se borra al año. Si una pregunta se repite sin respuesta, agrégala a las preguntas frecuentes.")} />
      {falla && <div className="mb-5"><Aviso tipo="mal">{falla}</Aviso></div>}
      <div role="group" aria-label={t("Mostrar")} className="mb-5 flex flex-wrap gap-2">
        {FILTROS.map((f) => <button key={f.texto} type="button" aria-pressed={f === filtro} onClick={() => setFiltro(f)} className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-3.5 font-medium transition-colors ${f === filtro ? "border-marino bg-marino text-white" : "border-linea bg-white text-marino hover:border-marino"}`}>{f.texto}<span className={`text-base ${f === filtro ? "text-celeste" : "text-gris"}`}>{data.consultas.filter(f.es).length}</span></button>)}
      </div>
      {visibles.length === 0 ? (
        <div className={`${tarjeta} px-6 py-14 text-center`}><MessageSquareText className="mx-auto size-9 text-marino" aria-hidden="true" /><p className="mt-3 text-gris">{data.consultas.length ? t("No hay consultas de este tipo.") : t("Todavía nadie escribió en el asistente.")}</p></div>
      ) : (
        <ul className={`${tarjeta} divide-y divide-linea overflow-hidden`}>
          {visibles.map((c) => (
            <li key={c.id} className="flex flex-wrap items-start gap-x-4 gap-y-2 px-4 py-4 sm:px-5">
              <div className="min-w-60 flex-1">
                <p className="font-bold leading-snug text-marino wrap-anywhere">{c.pregunta}</p>
                <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-base text-gris"><span className={`rounded-full px-3 py-0.5 font-bold ${RESULTADOS[c.resultado].clase}`}>{RESULTADOS[c.resultado].texto}</span>{fechaLarga(new Date(c.creado).toLocaleDateString("en-CA"))}{c.con_ia && <span>{t("Con IA")}</span>}</p>
                <details className="mt-1"><summary className="inline-flex min-h-11 cursor-pointer items-center text-marino underline">{t("Ver qué respondió")}</summary><p className="whitespace-pre-line rounded-xl bg-bruma p-4 wrap-anywhere">{c.respuesta}</p></details>
              </div>
              <div className="flex items-center gap-1">
                {FILTROS[1].es(c) && <Link to="/panel/preguntas/nuevo" state={{ inicial: { pregunta: c.pregunta.slice(0, 250) } }} className="boton boton-linea"><Plus className="size-5" aria-hidden="true" />{t("Crear pregunta")}</Link>}
                <button type="button" className={`${icono} hover:bg-red-50 hover:text-red-700`} aria-label={t("Eliminar «{0}»", c.pregunta)} title={t("Eliminar")} onClick={() => eliminar(c.id)}><Trash2 className="size-5" /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export function Biblioteca() {
  const { data, error, refetch } = useQuery({ queryKey: ["admin", "biblioteca"], queryFn: admin.biblioteca });
  const consultas = useQuery({ queryKey: ["admin", "consultas"], queryFn: admin.consultas });
  const cache = useQueryClient();
  const dialogo = useRef<HTMLDialogElement>(null);
  const [archivo, setArchivo] = useState<File | null>(null);
  const [titulo, setTitulo] = useState("");
  const [cita, setCita] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState<{ tipo: "bien" | "mal"; texto: string } | null>(null);
  const [aBorrar, setABorrar] = useState<{ id: number; titulo: string } | null>(null);
  if (error && !data) return <Fallo error={error} reintentar={refetch} />;
  if (!data) return <Cargando />;

  const elegir = ([f]: File[]) => {
    if (!f) return;
    if (f.type !== "application/pdf") return setAviso({ tipo: "mal", texto: t("Elige un archivo PDF.") });
    setAviso(null);
    setArchivo(f);
    if (!titulo) setTitulo(f.name.replace(/\.pdf$/i, "").slice(0, 250));
  };
  const agregar = async (e: FormEvent) => {
    e.preventDefault();
    if (!archivo) return setAviso({ tipo: "mal", texto: t("Primero elige un PDF.") });
    setOcupado(true);
    setAviso(null);
    try {
      await admin.agregarDocumento(archivo, titulo, cita);
      setArchivo(null); setTitulo(""); setCita("");
      await cache.invalidateQueries({ queryKey: ["admin", "biblioteca"] });
      setAviso({ tipo: "bien", texto: t("Documento agregado a la biblioteca.") });
    } catch (err) { setAviso({ tipo: "mal", texto: (err as Error).message }); }
    finally { setOcupado(false); }
  };
  const eliminar = async () => {
    if (!aBorrar) return;
    try { await admin.eliminar("biblioteca", aBorrar.id); setAviso({ tipo: "bien", texto: t("Documento eliminado.") }); await cache.invalidateQueries({ queryKey: ["admin", "biblioteca"] }); }
    catch (e) { setAviso({ tipo: "mal", texto: (e as Error).message }); }
    dialogo.current?.close();
  };
  return (
    <>
      <CabeceraPanel titulo={t("Biblioteca del asistente")} texto={t("Guías y artículos que el asistente consulta para responder lo que no está en las preguntas frecuentes. No se publican en el sitio.")} />
      {consultas.data && !consultas.data.con_ia && <p className="mb-5 rounded-xl bg-amber-100 px-4 py-3 text-amber-950">{t("La inteligencia artificial está desactivada: por ahora el asistente responde solo con las preguntas frecuentes. Se activa en el servidor.")}</p>}
      {aviso && <div className="mb-5"><Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso></div>}
      <form onSubmit={agregar} className={`${tarjeta} mb-6 grid gap-5 p-5 sm:grid-cols-2 sm:p-7`}>
        <h2 className="text-2xl text-marino sm:col-span-2">{t("Agregar un documento")}</h2>
        <div className="sm:col-span-2"><ZonaArchivos id="pdf-biblioteca" acepta="application/pdf" ocupado={ocupado} recibir={elegir} texto={archivo ? archivo.name : t("Elegir PDF")} /></div>
        <label className="font-bold">{t("Título")}<input required maxLength={250} className={`${entrada} mt-1.5`} value={titulo} onChange={(e) => setTitulo(e.target.value)} /></label>
        <label className="font-bold">{t("Revista o DOI")}<input maxLength={250} className={`${entrada} mt-1.5`} value={cita} onChange={(e) => setCita(e.target.value)} /></label>
        <button className="boton boton-siac justify-self-start" disabled={ocupado}><Plus className="size-5" aria-hidden="true" />{ocupado ? t("Leyendo el PDF…") : t("Agregar")}</button>
      </form>
      <h2 className="mb-4 text-2xl text-marino">{t("{0} documentos", data.length)}</h2>
      <ul className={`${tarjeta} divide-y divide-linea overflow-hidden`}>
        {data.map((d) => (
          <li key={d.id} className="flex items-center gap-4 px-4 py-3.5 sm:px-5">
            <span className="hidden size-12 shrink-0 place-items-center rounded-full bg-bruma text-marino sm:grid"><BookOpenText className="size-5" aria-hidden="true" /></span>
            <div className="min-w-0 flex-1"><p className="font-bold leading-snug text-marino">{d.titulo}</p><p className="text-base text-gris wrap-anywhere">{[d.cita, d.idioma === "es" ? t("Español") : t("Inglés")].filter(Boolean).join(" · ")}</p></div>
            <button type="button" className={`${icono} hover:bg-red-50 hover:text-red-700`} aria-label={t("Eliminar «{0}»", d.titulo)} title={t("Eliminar")} onClick={() => { setABorrar(d); dialogo.current?.showModal(); }}><Trash2 className="size-5" /></button>
          </li>
        ))}
      </ul>
      <dialog ref={dialogo} aria-labelledby="t-eliminar-doc" className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl p-7 text-tinta backdrop:bg-marino-hondo/60">
        <h2 id="t-eliminar-doc" className="text-2xl text-marino">{t("¿Quitar de la biblioteca?")}</h2>
        <p className="mt-3 font-bold">{aBorrar?.titulo}</p>
        <p className="mt-2">{t("El asistente dejará de usarlo. Para recuperarlo tendrás que subir el PDF de nuevo.")}</p>
        <div className="mt-6 flex flex-wrap gap-3"><button type="button" autoFocus className="boton boton-linea" onClick={() => dialogo.current?.close()}>{t("Cancelar")}</button><button type="button" className="boton bg-red-700 text-white hover:bg-red-800" onClick={eliminar}>{t("Quitar")}</button></div>
      </dialog>
    </>
  );
}
