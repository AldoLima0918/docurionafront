import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown, ImagePlus, Plus, Trash2 } from "lucide-react";
import { admin, urlArchivo, type Bloque, type Elemento, type TipoBloque } from "@/lib/api";
import { Editor } from "./Editor";
import { useTemas } from "./Etiquetas";
import { mover } from "./mover";
import { entrada, icono } from "./ui";

type CampoElemento = { nombre: "titulo" | "detalle" | "texto" | "pais" | "url"; etiqueta: string; largo?: boolean; max: number };
const NOMBRE = (etiqueta: string): CampoElemento => ({ nombre: "titulo", etiqueta, max: 400 });
const TIPOS: Record<TipoBloque, { texto: string; ayuda: string; uno: string; imagen?: boolean; campos: CampoElemento[] }> = {
  texto: { texto: "Texto e imágenes", ayuda: "Párrafos, subtítulos, listas, enlaces e imágenes.", uno: "", campos: [] },
  linea: { texto: "Línea de tiempo", ayuda: "Hechos ordenados por año.", uno: "hecho", imagen: true, campos: [{ nombre: "detalle", etiqueta: "Año", max: 250 }, NOMBRE("Título"), { nombre: "texto", etiqueta: "Texto", largo: true, max: 3000 }] },
  personas: { texto: "Personas", ayuda: "Autoridades o presidentes, con foto o sin ella.", uno: "persona", imagen: true, campos: [NOMBRE("Nombre"), { nombre: "detalle", etiqueta: "Cargo o período", max: 250 }, { nombre: "pais", etiqueta: "País", max: 80 }, { nombre: "texto", etiqueta: "Correo", max: 3000 }] },
  logos: { texto: "Logos", ayuda: "Logos de instituciones, con enlace si lo tienen.", uno: "logo", imagen: true, campos: [NOMBRE("Nombre"), { nombre: "url", etiqueta: "Enlace", max: 500 }] },
  tarjetas: { texto: "Tarjetas con enlace", ayuda: "Artículos, libros o recursos de otras páginas.", uno: "tarjeta", imagen: true, campos: [NOMBRE("Título"), { nombre: "detalle", etiqueta: "Fecha y autor", max: 250 }, { nombre: "url", etiqueta: "Enlace", max: 500 }] },
  videos: { texto: "Videos y podcasts", ayuda: "Pega el enlace de YouTube o Spotify.", uno: "video", campos: [NOMBRE("Título"), { nombre: "url", etiqueta: "Enlace de YouTube o Spotify", max: 500 }] },
  articulos: { texto: "Artículos de un tema", ayuda: "Muestra solos los últimos artículos del tema que elijas.", uno: "", campos: [] },
  consejos: { texto: "Consejos científicos", ayuda: "Muestra las tarjetas de todos los consejos, con buscador.", uno: "", campos: [] },
};
const VACIO: Elemento = { titulo: "", detalle: "", texto: "", pais: "", imagen: null, url: null };

function Elementos({ tipo, leer, cambiar }: { tipo: TipoBloque; leer: () => Elemento[]; cambiar: (v: Elemento[]) => void }) {
  const def = TIPOS[tipo];
  const items = leer();
  const [subiendo, setSubiendo] = useState<number | null>(null);
  const [error, setError] = useState("");
  // Se parte siempre de la lista más reciente: la subida de una imagen termina después de otras ediciones.
  const editar = (i: number, parche: Partial<Elemento>) => cambiar(leer().map((x, n) => (n === i ? { ...x, ...parche } : x)));
  const subir = async (i: number, f?: File) => {
    if (!f) return;
    setError("");
    if (!f.type.startsWith("image/")) return setError("Elige una imagen.");
    setSubiendo(i);
    try { editar(i, { imagen: (await admin.subir(f)).id }); }
    catch (e) { setError((e as Error).message); }
    finally { setSubiendo(null); }
  };
  const ocupado = subiendo !== null;
  const agregar = (alInicio: boolean) => cambiar(alInicio ? [{ ...VACIO }, ...leer()] : [...leer(), { ...VACIO }]);
  return (
    <div>
      {items.length > 5 && <button type="button" className="boton boton-linea mb-3" disabled={ocupado} onClick={() => agregar(true)}><Plus className="size-5" aria-hidden="true" />Agregar {def.uno} al inicio</button>}
      {error && <p role="alert" className="mb-3 text-red-700">{error}</p>}
      <ul className="space-y-3">
        {items.map((x, i) => (
          <li key={i} className="flex flex-wrap items-start gap-3 rounded-xl border border-linea p-3">
            {def.imagen && (
              <div className="w-24 shrink-0">
                <label className="grid aspect-square cursor-pointer place-items-center overflow-hidden rounded-lg border border-dashed border-borde bg-bruma text-marino focus-within:outline-3 focus-within:outline-siac hover:border-marino">
                  {subiendo === i ? <span className="text-base">Subiendo…</span> : x.imagen ? <img src={urlArchivo(x.imagen)} alt="" loading="lazy" className="size-full object-contain" /> : <ImagePlus className="size-6" aria-hidden="true" />}
                  <input type="file" accept="image/*" className="sr-only" disabled={ocupado} aria-label={`${x.imagen ? "Cambiar" : "Subir"} imagen de ${x.titulo || `${def.uno} ${i + 1}`}`} onChange={(e) => { void subir(i, e.target.files?.[0]); e.target.value = ""; }} />
                </label>
                {x.imagen && <button type="button" disabled={ocupado} className="min-h-9 w-full text-base text-gris hover:text-red-700 hover:underline" onClick={() => editar(i, { imagen: null })}>Quitar</button>}
              </div>
            )}
            <div className="grid min-w-56 flex-1 gap-2 sm:grid-cols-2">
              {def.campos.map((c) => {
                const comun = { "aria-label": `${c.etiqueta}, ${def.uno} ${i + 1}`, placeholder: c.etiqueta, maxLength: c.max, value: x[c.nombre] ?? "", className: entrada };
                return <div key={c.nombre} className={c.largo || c.nombre === "url" ? "sm:col-span-2" : ""}>{c.largo ? <textarea rows={4} {...comun} onChange={(e) => editar(i, { [c.nombre]: e.target.value })} /> : <input {...comun} onChange={(e) => editar(i, { [c.nombre]: e.target.value })} />}</div>;
              })}
            </div>
            <span className="flex">
              <button type="button" className={icono} disabled={ocupado || i === 0} aria-label={`Subir ${def.uno} ${i + 1}`} onClick={() => cambiar(mover(leer(), i, -1))}><ArrowUp className="size-5" /></button>
              <button type="button" className={icono} disabled={ocupado || i === items.length - 1} aria-label={`Bajar ${def.uno} ${i + 1}`} onClick={() => cambiar(mover(leer(), i, 1))}><ArrowDown className="size-5" /></button>
              <button type="button" className={`${icono} hover:text-red-700`} disabled={ocupado} aria-label={`Quitar ${def.uno} ${i + 1}`} onClick={() => cambiar(leer().filter((_, n) => n !== i))}><Trash2 className="size-5" /></button>
            </span>
          </li>
        ))}
      </ul>
      <button type="button" className="boton boton-linea mt-3" disabled={ocupado} onClick={() => agregar(false)}><Plus className="size-5" aria-hidden="true" />Agregar {def.uno}</button>
    </div>
  );
}

function Tema({ valor, cambiar }: { valor: string; cambiar: (v: string) => void }) {
  const temas = useTemas();
  return (
    <label className="block font-bold">Tema
      <select className={`${entrada} mt-1.5 font-normal`} value={valor} onChange={(e) => cambiar(e.target.value)}>
        <option value="">Elige un tema</option>
        {valor && !temas.includes(valor) && <option>{valor}</option>}
        {temas.map((t) => <option key={t}>{t}</option>)}
      </select>
    </label>
  );
}

let siguiente = 0;
export function Bloques({ id, valor, cambiar }: { id: string; valor: Bloque[]; cambiar: (v: Bloque[]) => void }) {
  // Cada bloque lleva una clave propia para que el editor de texto siga a su bloque al reordenar.
  const [claves, setClaves] = useState(() => valor.map(() => ++siguiente));
  const [abiertos, setAbiertos] = useState<number[]>(() => (valor.length === 1 ? [...claves] : []));
  const actual = useRef({ valor, claves });
  actual.current = { valor, claves };
  const aplicar = (v: Bloque[], c = actual.current.claves) => { actual.current = { valor: v, claves: c }; setClaves(c); cambiar(v); };
  const editar = (clave: number, parche: Partial<Bloque>) => aplicar(actual.current.valor.map((b, n) => (actual.current.claves[n] === clave ? { ...b, ...parche } : b)));
  const desplazar = (i: number, paso: number) => aplicar(mover(actual.current.valor, i, paso), mover(actual.current.claves, i, paso));
  const quitar = (i: number) => aplicar(actual.current.valor.filter((_, n) => n !== i), actual.current.claves.filter((_, n) => n !== i));
  const agregar = (tipo: TipoBloque) => {
    const clave = ++siguiente;
    aplicar([...actual.current.valor, { tipo, titulo: "", contenido: "", items: TIPOS[tipo].campos.length ? [{ ...VACIO }] : [] }], [...actual.current.claves, clave]);
    setAbiertos((a) => [...a, clave]);
  };
  return (
    <div>
      <ol className="space-y-4">
        {valor.map((b, i) => {
          const clave = claves[i];
          const def = TIPOS[b.tipo];
          const abierto = abiertos.includes(clave);
          const nombre = b.titulo || def.texto;
          return (
            <li key={clave} className="rounded-2xl border border-linea">
              <div className="flex flex-wrap items-center gap-1 p-2">
                <button type="button" aria-expanded={abierto} aria-controls={`${id}-${clave}`} onClick={() => setAbiertos((a) => (abierto ? a.filter((c) => c !== clave) : [...a, clave]))} className="flex min-h-12 min-w-48 flex-1 items-center gap-3 rounded-xl px-3 text-left hover:bg-bruma">
                  <ChevronDown className={`size-5 shrink-0 text-marino transition-transform ${abierto ? "" : "-rotate-90"}`} aria-hidden="true" />
                  <span><span className="block font-bold leading-snug text-marino">{nombre}</span><span className="text-base text-gris">{b.titulo ? def.texto : ""}{b.titulo && b.items.length ? " · " : ""}{b.items.length ? `${b.items.length} ${b.items.length === 1 ? "elemento" : "elementos"}` : ""}</span></span>
                </button>
                <span className="ml-auto flex">
                  <button type="button" className={icono} disabled={i === 0} aria-label={`Subir el bloque ${nombre}`} onClick={() => desplazar(i, -1)}><ArrowUp className="size-5" /></button>
                  <button type="button" className={icono} disabled={i === valor.length - 1} aria-label={`Bajar el bloque ${nombre}`} onClick={() => desplazar(i, 1)}><ArrowDown className="size-5" /></button>
                  <button type="button" className={`${icono} hover:text-red-700`} aria-label={`Quitar el bloque ${nombre}`} onClick={() => { if (window.confirm(`¿Quitar el bloque «${nombre}»? El cambio se aplica al guardar la página.`)) quitar(i); }}><Trash2 className="size-5" /></button>
                </span>
              </div>
              {abierto && (
                <div id={`${id}-${clave}`} className="space-y-5 border-t border-linea p-4">
                  <label className="block font-bold">Título del bloque <span className="font-normal text-gris">(opcional)</span><input className={`${entrada} mt-1.5`} maxLength={250} value={b.titulo} onChange={(e) => editar(clave, { titulo: e.target.value })} /></label>
                  {(b.tipo === "texto" || b.contenido) && <div><p id={`${id}-${clave}-t-e`} className="mb-1.5 font-bold">Texto</p><Editor id={`${id}-${clave}-t`} valor={b.contenido} cambiar={(contenido) => editar(clave, { contenido })} /></div>}
                  {b.tipo === "articulos" && <Tema valor={b.tema ?? ""} cambiar={(tema) => editar(clave, { tema })} />}
                  {def.campos.length > 0 && <Elementos tipo={b.tipo} leer={() => actual.current.valor[actual.current.claves.indexOf(clave)]?.items ?? []} cambiar={(items) => editar(clave, { items })} />}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <p className="mb-2 mt-6 font-bold">Agregar un bloque</p>
      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {Object.entries(TIPOS).map(([k, t]) => <li key={k}><button type="button" onClick={() => agregar(k as TipoBloque)} className="flex h-full w-full items-start gap-2 rounded-xl border border-linea p-3 text-left transition-colors hover:border-marino hover:bg-bruma"><Plus className="mt-0.5 size-5 shrink-0 text-siac" aria-hidden="true" /><span><span className="block font-bold text-marino">{t.texto}</span><span className="block text-base leading-snug text-gris">{t.ayuda}</span></span></button></li>)}
      </ul>
    </div>
  );
}
