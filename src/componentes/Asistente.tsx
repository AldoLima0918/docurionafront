import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, ChevronDown, HeartPulse, ListChecks, MessageCircleQuestion, RotateCcw, SendHorizontal, TriangleAlert, X } from "lucide-react";
import { ErrorApi, publica, type PreguntaBreve, type RespuestaAsistente } from "@/lib/api";
import { t } from "@/lib/idioma";

type Mensaje = { clave: number; pregunta: string; respuesta?: RespuestaAsistente; error?: string };

const PAGINAS: Record<string, string> = { "/formacion": t("Ver la formación"), "/consejo": t("Conocer el Consejo"), "/contacto": t("Ir a contacto"), "/siac/calendario": t("Ver el calendario"), "/publicaciones": t("Ver las noticias") };

const conCorreos = (texto: string) => texto.split(/([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/).map((x, i) => (i % 2 ? <a key={i} href={`mailto:${x}`} className="enlace">{x}</a> : x));

/** Párrafos y listas con «- »: es todo el formato que usan las respuestas. */
function Texto({ children }: { children: string }) {
  return (
    <div className="space-y-2.5 wrap-anywhere">
      {children.split(/\n{2,}/).map((bloque, i) => {
        const lineas = bloque.split("\n").filter((l) => l.trim());
        return lineas.every((l) => l.startsWith("- "))
          ? <ul key={i} className="list-disc space-y-1 pl-5 marker:text-siac">{lineas.map((l, j) => <li key={j}>{conCorreos(l.slice(2))}</li>)}</ul>
          : <p key={i} className="whitespace-pre-line">{conCorreos(bloque)}</p>;
      })}
    </div>
  );
}

const opcion = "flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border border-linea bg-white px-3.5 py-2 text-left font-medium leading-snug text-marino transition-colors hover:border-marino hover:bg-bruma";
function Opciones({ lista, elegir, ocupado }: { lista: PreguntaBreve[]; elegir: (p: PreguntaBreve) => void; ocupado: boolean }) {
  return <ul className="space-y-2">{lista.map((p) => <li key={p.id}><button type="button" className={opcion} disabled={ocupado} onClick={() => elegir(p)}>{p.pregunta}<ArrowRight className="size-4 shrink-0 text-siac" aria-hidden="true" /></button></li>)}</ul>;
}

function Respuesta({ r, elegir, ocupado, salir }: { r: RespuestaAsistente; elegir: (p: PreguntaBreve) => void; ocupado: boolean; salir: () => void }) {
  const urgente = r.tipo === "urgencia";
  return (
    <div className={`mr-4 rounded-2xl rounded-tl-sm p-4 ${urgente ? "border-2 border-red-700 bg-red-50 text-red-950" : "bg-bruma"}`}>
      {urgente && <p className="mb-2 flex items-center gap-2 font-bold text-red-800"><TriangleAlert className="size-5" aria-hidden="true" />{t("Busca ayuda ahora")}</p>}
      <Texto>{r.respuesta}</Texto>
      {r.sugerencias.length > 0 && <div className="mt-3"><Opciones lista={r.sugerencias} elegir={elegir} ocupado={ocupado} /></div>}
      {r.enlace?.startsWith("/") && <Link to={r.enlace} onClick={salir} className="enlace mt-3 inline-flex min-h-11 items-center gap-1.5">{PAGINAS[r.enlace] ?? t("Ver más en el sitio")}<ArrowRight className="size-4" aria-hidden="true" /></Link>}
      {r.fuentes.length > 0 && (
        <details className="group mt-3 border-t border-celeste pt-1 text-base">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 font-bold text-marino [&::-webkit-details-marker]:hidden"><ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden="true" />{r.fuentes.length === 1 ? t("Fuente") : t("Fuentes ({0})", r.fuentes.length)}</summary>
          <ul className="space-y-1.5 pb-1 text-gris wrap-anywhere">{r.fuentes.map((f) => <li key={f}>{f}</li>)}</ul>
        </details>
      )}
    </div>
  );
}

export function Asistente() {
  const [abierto, setAbierto] = useState(false);
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [texto, setTexto] = useState("");
  const boton = useRef<HTMLButtonElement>(null);
  const ventana = useRef<HTMLDivElement>(null);
  const zona = useRef<HTMLDivElement>(null);
  const ultimo = useRef<HTMLLIElement>(null);
  const cuenta = useRef(0);
  const { data: menu, error, refetch } = useQuery({ queryKey: ["asistente"], queryFn: publica.asistente, enabled: abierto });
  const ocupado = mensajes.some((m) => !m.respuesta && !m.error);
  const total = mensajes.length;

  const cerrar = () => { setAbierto(false); requestAnimationFrame(() => boton.current?.focus()); };
  useEffect(() => { if (abierto) ventana.current?.focus({ preventScroll: true }); }, [abierto]);
  // La respuesta se lee desde el principio: se sube la pregunta al borde de la ventana.
  useEffect(() => { if (abierto && total && zona.current && ultimo.current) zona.current.scrollTo({ top: ultimo.current.offsetTop - 16, behavior: "smooth" }); }, [abierto, total, ocupado]);

  const enviar = async (pregunta: string, pedir: () => Promise<RespuestaAsistente>) => {
    if (ocupado) return;
    const clave = ++cuenta.current;
    setMensajes((m) => [...m, { clave, pregunta }]);
    const poner = (d: Partial<Mensaje>) => setMensajes((m) => m.map((x) => (x.clave === clave ? { ...x, ...d } : x)));
    try { poner({ respuesta: await pedir() }); }
    catch (e) { poner({ error: e instanceof ErrorApi ? e.message : t("No se pudo responder. Inténtalo de nuevo.") }); }
  };
  const elegir = (p: PreguntaBreve) => enviar(p.pregunta, () => publica.asistenteElegir(p.id));
  const escribir = (e: FormEvent) => {
    e.preventDefault();
    const pregunta = texto.trim();
    if (!pregunta || ocupado) return;
    setTexto("");
    const historial = mensajes.filter((m) => m.respuesta).slice(-3).flatMap((m) => [{ autor: "persona" as const, texto: m.pregunta }, { autor: "asistente" as const, texto: m.respuesta!.respuesta }]);
    enviar(pregunta, () => publica.asistentePreguntar(pregunta, historial));
  };
  const cabecera = "grid size-11 place-items-center rounded-xl hover:bg-white/15";

  return (
    <>
      <button ref={boton} type="button" aria-expanded={abierto} aria-label={t("¿Tienes dudas? Abrir el asistente")} onClick={() => setAbierto(true)}
        className={`fixed bottom-4 right-4 z-40 flex min-h-14 min-w-14 items-center justify-center gap-2.5 rounded-full bg-siac font-bold text-white shadow-lg shadow-marino-hondo/30 ring-2 ring-white transition hover:bg-siac-hondo sm:bottom-6 sm:right-6 sm:px-5 print:hidden ${abierto ? "invisible" : ""}`}>
        <MessageCircleQuestion className="size-6" aria-hidden="true" /><span className="max-sm:hidden">{t("¿Tienes dudas?")}</span>
      </button>
      {abierto && (
        <div ref={ventana} role="dialog" aria-labelledby="t-asistente" tabIndex={-1} onKeyDown={(e) => { if (e.key === "Escape") cerrar(); }}
          className="entra-asistente fixed inset-0 z-50 flex flex-col overflow-hidden bg-white text-lg leading-snug shadow-2xl outline-none sm:inset-auto sm:bottom-6 sm:right-6 sm:h-[min(42rem,calc(100dvh-3rem))] sm:w-104 sm:rounded-3xl sm:border sm:border-linea print:hidden">
          <div className="sobre-marino flex shrink-0 items-center gap-3 bg-marino py-3 pl-5 pr-3 text-white">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-siac"><HeartPulse className="size-6" aria-hidden="true" /></span>
            <div className="min-w-0 flex-1"><h2 id="t-asistente" className="text-xl">{t("Asistente")}</h2><p className="text-base text-celeste">{t("Resuelve tus dudas")}</p></div>
            {total > 0 && <button type="button" aria-label={t("Empezar de nuevo")} title={t("Empezar de nuevo")} disabled={ocupado} className={cabecera} onClick={() => { setMensajes([]); zona.current?.scrollTo({ top: 0 }); ventana.current?.focus(); }}><RotateCcw className="size-5" /></button>}
            <button type="button" aria-label={t("Cerrar el asistente")} title={t("Cerrar")} className={cabecera} onClick={cerrar}><X className="size-6" /></button>
          </div>

          <div ref={zona} className="relative flex-1 overflow-y-auto overscroll-contain p-4">
            <p className="mr-4 rounded-2xl rounded-tl-sm bg-bruma p-4">{t("¡Hola! Elige una pregunta frecuente o escribe la tuya abajo.")}</p>
            {error && !menu ? <p role="alert" className="mt-4 text-red-700">{t("No se pudieron cargar las preguntas.")}{" "}<button type="button" className="enlace" onClick={() => refetch()}>{t("Reintentar")}</button></p> : menu && (
              <div className="mt-4 space-y-4">
                <Opciones lista={menu.destacadas} elegir={elegir} ocupado={ocupado} />
                <section aria-labelledby="t-temas">
                  <h3 id="t-temas" className="mb-2 text-xl text-marino">{t("Más preguntas por tema")}</h3>
                  <div className="divide-y divide-linea rounded-xl border border-linea">
                    {menu.temas.map((t) => (
                      <details key={t.nombre} name="tema-asistente" className="group">
                        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-3.5 py-2 font-bold text-marino [&::-webkit-details-marker]:hidden">{t.nombre}<ChevronDown className="size-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" /></summary>
                        <div className="px-3 pb-3"><Opciones lista={t.preguntas} elegir={elegir} ocupado={ocupado} /></div>
                      </details>
                    ))}
                  </div>
                </section>
              </div>
            )}
            {/* El espacio al final permite subir la última pregunta al borde. */}
            <ol aria-live="polite" className={total ? "mt-6 space-y-5" : ""}>
              {mensajes.map((m, i) => (
                <li key={m.clave} ref={i === total - 1 ? ultimo : undefined} className={`space-y-3 ${i === total - 1 ? "min-h-88" : ""}`}>
                  <p className="ml-auto w-fit max-w-[88%] rounded-2xl rounded-tr-sm bg-marino px-4 py-2.5 text-white wrap-anywhere"><span className="sr-only">{t("Tu pregunta:")}{" "}</span>{m.pregunta}</p>
                  {m.respuesta ? <Respuesta r={m.respuesta} elegir={elegir} ocupado={ocupado} salir={() => { if (!window.matchMedia("(min-width: 40rem)").matches) setAbierto(false); }} />
                    : m.error ? <p className="rounded-xl bg-red-50 p-4 text-red-800">{m.error}</p>
                    : <p className="w-fit rounded-2xl rounded-tl-sm bg-bruma p-4 text-gris">{t("Buscando la respuesta…")}</p>}
                </li>
              ))}
            </ol>
          </div>

          <form onSubmit={escribir} className="shrink-0 border-t border-linea p-3">
            {total > 0 && <button type="button" className="mb-1 inline-flex min-h-11 items-center gap-2 font-bold text-marino hover:underline" onClick={() => zona.current?.scrollTo({ top: 0, behavior: "smooth" })}><ListChecks className="size-5" aria-hidden="true" />{t("Ver preguntas frecuentes")}</button>}
            <div className="flex gap-2">
              <input aria-label={t("Escribe tu pregunta")} placeholder={t("Escribe tu pregunta…")} maxLength={500} autoComplete="off" value={texto} onChange={(e) => setTexto(e.target.value)} aria-describedby="n-asistente"
                className="min-h-12 min-w-0 flex-1 rounded-xl border border-borde bg-white px-3.5" />
              <button aria-label={t("Enviar")} title={t("Enviar")} disabled={ocupado || !texto.trim()} className="grid size-12 shrink-0 place-items-center rounded-xl bg-siac text-white transition-colors hover:bg-siac-hondo disabled:bg-gris/40"><SendHorizontal className="size-5" /></button>
            </div>
            <p id="n-asistente" className="mt-2 text-sm leading-snug text-gris">{t("Es información general y no reemplaza a tu médico. No escribas datos personales.")}{menu?.con_ia && ` ${t("Lo que escribas puede responderse con inteligencia artificial.")}`}</p>
          </form>
        </div>
      )}
    </>
  );
}
