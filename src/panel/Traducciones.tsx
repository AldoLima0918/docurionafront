import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Search, Sparkles } from "lucide-react";
import { Cargando, Fallo, Filtro } from "@/componentes/comunes";
import { admin, contenidoParaGuardar, contenidoParaVer, type Fragmento } from "@/lib/api";
import { sinTildes } from "@/lib/formato";
import { idioma, t } from "@/lib/idioma";
import { puedeSalir, useCambiosPendientes } from "./cambios";
import { limpiarPegado } from "./Editor";
import { SECCIONES } from "./secciones";
import { Aviso, CabeceraPanel, entrada, tarjeta } from "./ui";

type Destino = "en" | "pt";
const DESTINOS: { valor: Destino; texto: string }[] = [{ valor: "en", texto: t("Inglés") }, { valor: "pt", texto: t("Portugués") }];
const NOMBRES: Record<string, string> = { ...Object.fromEntries(SECCIONES.map((s) => [s.ruta, s.titulo])), sitio: t("Textos del sitio") };
const POR_VEZ = 50;

function Avance({ hecho, total, texto }: { hecho: number; total: number; texto: string }) {
  const parte = Math.floor((hecho / total) * 100);
  return (
    <span className="block w-32 whitespace-nowrap text-base">
      <span className="flex justify-between gap-2"><span>{texto}</span><span className={hecho === total ? "font-bold text-siac-hondo" : "text-gris"}>{parte} %</span></span>
      <span aria-hidden="true" className="mt-1 block h-1.5 overflow-hidden rounded-full bg-linea"><span className={`block h-full rounded-full ${hecho === total ? "bg-siac" : "bg-marino"}`} style={{ width: `${parte}%` }} /></span>
    </span>
  );
}

/** Todo el contenido, con cuánto está traducido a cada idioma. */
export function Traducciones() {
  const { data, error, refetch } = useQuery({ queryKey: ["admin", "traducciones"], queryFn: admin.traducciones });
  const [ruta, setRuta] = useState("");
  const [estado, setEstado] = useState<"" | "falta">("");
  const [busqueda, setBusqueda] = useState("");
  const [tope, setTope] = useState(POR_VEZ);
  if (error && !data) return <Fallo error={error} reintentar={refetch} />;
  if (!data) return <Cargando />;
  const buscado = sinTildes(busqueda.trim());
  const nombreDe = (f: { ruta: string; nombre: string }) => f.nombre || NOMBRES[f.ruta];
  const visibles = data.fichas.filter((f) => (!ruta || f.ruta === ruta) && (!estado || f.en < f.total || f.pt < f.total) && sinTildes(nombreDe(f)).includes(buscado));
  return (
    <>
      <CabeceraPanel titulo={t("Traducciones")} texto={t("El contenido se escribe en español. Aquí revisas y corriges cómo se lee en inglés y en portugués.")} />
      <p className="mb-5 rounded-xl bg-bruma px-4 py-3">{data.con_ia ? t("Lo que publicas se traduce solo con inteligencia artificial. Conviene que una persona lo revise, sobre todo si es información médica.") : t("La traducción automática está desactivada en el servidor. Lo que no tenga traducción se muestra en español.")}</p>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Filtro nombre={t("Mostrar")} valor={estado} cambiar={setEstado} opciones={[{ valor: "", texto: t("Todo") }, { valor: "falta", texto: t("Por traducir") }]} />
        <select aria-label={t("Sección")} value={ruta} onChange={(e) => setRuta(e.target.value)} className={`${entrada} sm:w-60`}>
          <option value="">{t("Todas las secciones")}</option>
          {[...new Set(data.fichas.map((f) => f.ruta))].map((r) => <option key={r} value={r}>{NOMBRES[r]}</option>)}
        </select>
        <label className="relative w-full sm:ml-auto sm:w-72"><span className="sr-only">{t("Buscar")}</span><Search className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-gris" aria-hidden="true" /><input type="search" placeholder={t("Buscar")} value={busqueda} onChange={(e) => setBusqueda(e.target.value)} className={`${entrada} pl-11`} /></label>
      </div>
      {visibles.length === 0 ? <p role="status" className={`${tarjeta} px-6 py-12 text-center text-gris`}>{estado && !buscado ? t("Todo está traducido.") : t("Nada coincide con lo que buscas.")}</p> : (
        <ul className={`${tarjeta} divide-y divide-linea overflow-hidden`}>
          {visibles.slice(0, tope).map((f) => (
            <li key={`${f.ruta}-${f.id}`} className="relative flex flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3.5 transition-colors hover:bg-bruma/50 sm:px-5">
              <div className="min-w-60 flex-1"><Link to={`${f.ruta}/${f.id}`} className="font-bold leading-snug text-marino after:absolute after:inset-0 hover:underline">{nombreDe(f)}</Link><p className="text-base text-gris">{NOMBRES[f.ruta]}</p></div>
              {DESTINOS.map((d) => <Avance key={d.valor} hecho={f[d.valor]} total={f.total} texto={d.texto} />)}
            </li>
          ))}
        </ul>
      )}
      {visibles.length > tope && <button type="button" className="boton boton-linea mt-5" onClick={() => setTope(tope + POR_VEZ)}>{t("Ver más ({0} restantes)", visibles.length - tope)}</button>}
    </>
  );
}

/** Un párrafo con negritas o enlaces: se edita a la vista, sin mostrar las etiquetas. */
function Rico({ valor, cambiar, etiqueta, destino }: { valor: string; cambiar: (v: string) => void; etiqueta: string; destino: Destino }) {
  const caja = useRef<HTMLDivElement>(null);
  // Solo se carga al montar: después lo maneja el navegador.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { caja.current!.innerHTML = contenidoParaVer(valor); }, []);
  return (
    <div ref={caja} role="textbox" aria-multiline="true" aria-label={etiqueta} lang={destino} contentEditable suppressContentEditableWarning className={`${entrada} [&_a]:underline`}
      onKeyDown={(e) => { if (e.key === "Enter") e.preventDefault(); }}
      onInput={(e) => cambiar(e.currentTarget.textContent?.trim() ? contenidoParaGuardar(e.currentTarget.innerHTML) : "")}
      onPaste={(e) => {
        e.preventDefault();
        const html = e.clipboardData.getData("text/html");
        if (html) document.execCommand("insertHTML", false, limpiarPegado(html));
        else document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
      }} />
  );
}

function Cuerpo({ ruta, id, destino, fragmentos, conIa }: { ruta: string; id: string; destino: Destino; fragmentos: Fragmento[]; conIa: boolean }) {
  const [textos, setTextos] = useState<Record<string, string>>({});
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState<{ tipo: "bien" | "mal"; texto: string } | null>(null);
  const consultas = useQueryClient();
  const cambiados = Object.entries(textos);
  useCambiosPendientes(cambiados.length > 0);
  const faltan = fragmentos.filter((f) => !f[destino]).length;
  const sinRevisar = fragmentos.filter((f) => f[destino]?.automatica).length;
  const hacer = async (tarea: () => Promise<string>) => {
    setOcupado(true);
    setAviso(null);
    try {
      const texto = await tarea();
      setTextos({});
      await consultas.invalidateQueries();
      setAviso({ tipo: "bien", texto });
    } catch (e) { setAviso({ tipo: "mal", texto: (e as Error).message }); }
    finally { setOcupado(false); }
  };
  const guardar = () => hacer(async () => {
    await admin.guardarTraduccion(ruta, id, destino, cambiados.map(([original, texto]) => ({ original, texto })));
    return t("Traducción guardada. Ya se ve en el sitio.");
  });
  const revisar = () => hacer(async () => {
    await admin.guardarTraduccion(ruta, id, destino, fragmentos.flatMap((f) => { const texto = textos[f.original] ?? f[destino]?.texto; return texto === undefined ? [] : [{ original: f.original, texto }]; }));
    return t("Traducción revisada. El sitio ya no la muestra como automática.");
  });
  const conInteligencia = () => hacer(async () => {
    const r = await admin.traducirConIa(ruta, id);
    return r.faltan ? t("Se tradujo casi todo. Quedaron {0} textos por completar a mano.", r.faltan) : t("Listo: todo quedó traducido. Revísalo antes de darlo por bueno.");
  });
  return (
    <>
      <p role="status" className="mb-4 text-gris">{faltan ? t("Faltan {0} de {1} textos.", faltan, fragmentos.length) : t("Todos los textos están traducidos.")}{sinRevisar > 0 && ` ${t("Automáticos sin revisar: {0}.", sinRevisar)}`}</p>
      <ol className={`${tarjeta} divide-y divide-linea`}>
        {fragmentos.map((f, i) => {
          const hecho = f[destino];
          const valor = textos[f.original] ?? hecho?.texto ?? "";
          const cambiar = (v: string) => setTextos((x) => ({ ...x, [f.original]: v }));
          const etiqueta = t("Traducción del texto {0}", i + 1);
          return (
            <li key={f.original} className="grid gap-x-6 gap-y-2 p-4 sm:p-5 lg:grid-cols-2">
              {f.rico ? <div lang="es" className="wrap-anywhere [&_a]:underline" dangerouslySetInnerHTML={{ __html: contenidoParaVer(f.original) }} /> : <p lang="es" className="whitespace-pre-line wrap-anywhere">{f.original}</p>}
              <div>
                {f.rico ? <Rico key={hecho?.texto ?? ""} valor={valor} cambiar={cambiar} etiqueta={etiqueta} destino={destino} />
                  : <textarea lang={destino} aria-label={etiqueta} rows={Math.max(1, Math.ceil(f.original.length / 40), f.original.split("\n").length)} value={valor} onChange={(e) => cambiar(e.target.value)} className={`${entrada} field-sizing-content block`} />}
                {(!hecho || hecho.automatica) && textos[f.original] === undefined && <p className={`mt-1 text-base ${hecho ? "text-gris" : "font-bold text-amber-800"}`}>{hecho ? t("Automática") : t("Falta: se muestra en español")}</p>}
              </div>
            </li>
          );
        })}
      </ol>
      <div className={`${tarjeta} sticky bottom-3 z-20 mt-6 space-y-3 p-3 shadow-lg sm:px-5`}>
        {aviso && <Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso>}
        <div className="flex flex-wrap gap-3">
          <button type="button" className="boton boton-siac disabled:opacity-50" disabled={ocupado || !cambiados.length} onClick={guardar}>{ocupado ? t("Guardando…") : t("Guardar cambios")}</button>
          {sinRevisar > 0 && <button type="button" className="boton boton-linea" disabled={ocupado} onClick={revisar}>{t("Marcar todo como revisado")}</button>}
          {conIa && faltan > 0 && !cambiados.length && <button type="button" className="boton boton-linea" disabled={ocupado} onClick={conInteligencia}><Sparkles className="size-5" aria-hidden="true" />{t("Traducir lo que falta con IA")}</button>}
        </div>
      </div>
    </>
  );
}

export function Traduccion() {
  const { ruta = "", id = "" } = useParams();
  const [destino, setDestino] = useState<Destino>(idioma === "pt" ? "pt" : "en");
  const { data, error, refetch } = useQuery({ queryKey: ["admin", "traducciones", ruta, id], queryFn: () => admin.traduccion(ruta, id), gcTime: 0, refetchOnWindowFocus: false, refetchOnReconnect: false });
  return (
    <>
      <Link to="/panel/traducciones" className="mb-2 inline-flex min-h-11 items-center gap-2 font-bold text-marino hover:underline"><ArrowLeft className="size-5" aria-hidden="true" />{t("Traducciones")}</Link>
      {error && !data ? <Fallo error={error} reintentar={refetch} /> : !data ? <Cargando /> : (
        <>
          <CabeceraPanel titulo={data.nombre || NOMBRES[ruta]} texto={t("A la izquierda, el original en español. A la derecha, su traducción.")}>
            <Filtro nombre={t("Idioma de la traducción")} valor={destino} cambiar={(v) => { if (v !== destino && puedeSalir()) setDestino(v); }} opciones={DESTINOS} />
          </CabeceraPanel>
          <Cuerpo key={destino} ruta={ruta} id={id} destino={destino} fragmentos={data.fragmentos} conIa={data.con_ia} />
        </>
      )}
    </>
  );
}
