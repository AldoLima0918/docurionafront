import { useEffect, useRef, useState } from "react";
import { Bold, Heading2, ImagePlus, Italic, Link2, List, ListOrdered, Pilcrow, Redo2, Undo2 } from "lucide-react";
import { admin, contenidoParaGuardar, contenidoParaVer, urlArchivo } from "@/lib/api";
import { t } from "@/lib/idioma";

const escapar = (texto: string) => texto.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** Quita estilos y clases de lo que se pega desde Word o una web. El servidor vuelve a sanear al guardar. */
export function limpiarPegado(html: string) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll("script,style,meta,link,title,iframe,img,svg,button,input").forEach((e) => e.remove());
  doc.body.querySelectorAll("*").forEach((e) => [...e.attributes].forEach((a) => {
    if (!(e.tagName === "A" && a.name === "href" && /^(https?:|mailto:)/i.test(a.value))) e.removeAttribute(a.name);
  }));
  doc.body.querySelectorAll("span,font,div").forEach((e) => e.replaceWith(...e.childNodes));
  return doc.body.innerHTML;
}

export function Editor({ id, valor, cambiar }: { id: string; valor: string; cambiar: (html: string) => void }) {
  const caja = useRef<HTMLDivElement>(null);
  const archivo = useRef<HTMLInputElement>(null);
  const seleccion = useRef<Range | null>(null);
  const [error, setError] = useState("");
  const [enlace, setEnlace] = useState<string | null>(null);

  // El contenido solo se carga al montar: después lo maneja el navegador.
  useEffect(() => {
    if (caja.current) caja.current.innerHTML = contenidoParaVer(valor) || "<p><br></p>";
    document.execCommand("defaultParagraphSeparator", false, "p");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const avisar = () => {
    if (!caja.current) return;
    // El navegador crea las listas dentro del párrafo actual, lo que no es HTML válido: se sacan al guardar.
    const copia = caja.current.cloneNode(true) as HTMLElement;
    copia.querySelectorAll("p > ul, p > ol").forEach((l) => l.parentElement?.replaceWith(...l.parentElement.childNodes));
    cambiar(contenidoParaGuardar(copia.innerHTML));
  };
  const recordar = () => {
    const s = getSelection();
    seleccion.current = s?.rangeCount && caja.current?.contains(s.anchorNode) ? s.getRangeAt(0).cloneRange() : null;
  };
  const ejecutar = (orden: string, dato?: string) => {
    caja.current?.focus();
    if (seleccion.current) {
      const s = getSelection();
      s?.removeAllRanges();
      s?.addRange(seleccion.current);
      seleccion.current = null;
    }
    document.execCommand(orden, false, dato);
    avisar();
  };
  const ponerEnlace = () => {
    const escrito = (enlace ?? "").trim();
    const url = /^(https?:\/\/|mailto:|\/(?!\/))/i.test(escrito) ? escrito : `https://${escrito}`;
    if (!escrito || !URL.canParse(url, location.origin)) return setError(t("Escribe un enlace completo, por ejemplo https://ejemplo.org."));
    setError("");
    setEnlace(null);
    if (seleccion.current?.collapsed ?? true) ejecutar("insertHTML", `<a href="${escapar(url)}">${escapar(escrito)}</a>`);
    else ejecutar("createLink", url);
  };
  const subir = async (f?: File) => {
    if (!f) return;
    setError("");
    try {
      const r = await admin.subir(f);
      ejecutar("insertHTML", `<p><img src="${urlArchivo(r.id)}" alt=""></p><p><br></p>`);
    } catch (e) { setError((e as Error).message); }
  };

  const botones = [
    { Icono: Bold, texto: t("Negrita"), hacer: () => ejecutar("bold") },
    { Icono: Italic, texto: t("Cursiva"), hacer: () => ejecutar("italic") },
    { Icono: Heading2, texto: t("Subtítulo"), hacer: () => ejecutar("formatBlock", "h2") },
    { Icono: Pilcrow, texto: t("Párrafo"), hacer: () => ejecutar("formatBlock", "p") },
    { Icono: List, texto: t("Lista"), hacer: () => ejecutar("insertUnorderedList") },
    { Icono: ListOrdered, texto: t("Lista numerada"), hacer: () => ejecutar("insertOrderedList") },
    { Icono: Link2, texto: t("Enlace"), hacer: () => { recordar(); setEnlace(""); } },
    { Icono: ImagePlus, texto: t("Imagen"), hacer: () => { recordar(); archivo.current?.click(); } },
    { Icono: Undo2, texto: t("Deshacer"), hacer: () => ejecutar("undo") },
    { Icono: Redo2, texto: t("Rehacer"), hacer: () => ejecutar("redo") },
  ];
  return (
    <div className="rounded-xl border border-borde bg-white">
      <div role="toolbar" aria-label={t("Formato del texto")} className="sticky top-16 z-10 lg:top-20 flex flex-wrap gap-1 rounded-t-xl border-b border-linea bg-bruma p-2">
        {botones.map(({ Icono, texto, hacer }) => (
          <button key={texto} type="button" title={texto} aria-label={texto} onMouseDown={(e) => e.preventDefault()} onClick={hacer} className="grid size-10 place-items-center rounded-md text-marino hover:bg-white"><Icono className="size-5" /></button>
        ))}
      </div>
      {enlace !== null && (
        <div className="flex flex-wrap gap-2 border-b border-linea p-3">
          <input autoFocus aria-label={t("Dirección del enlace")} value={enlace} onChange={(e) => setEnlace(e.target.value)} placeholder="https://"
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); ponerEnlace(); } if (e.key === "Escape") setEnlace(null); }} className="min-h-11 min-w-48 flex-1 rounded-lg border-[1.5px] border-linea px-3" />
          <button type="button" className="boton boton-siac" onClick={ponerEnlace}>{t("Poner enlace")}</button>
          <button type="button" className="boton boton-linea" onClick={() => setEnlace(null)}>{t("Cancelar")}</button>
        </div>
      )}
      <input ref={archivo} type="file" accept="image/*" hidden onChange={(e) => { subir(e.target.files?.[0]); e.target.value = ""; }} />
      {error && <p role="alert" className="border-b border-linea p-3 text-red-700">{error}</p>}
      <div ref={caja} id={id} role="textbox" aria-multiline="true" aria-labelledby={`${id}-e`} contentEditable suppressContentEditableWarning onInput={avisar}
        onPaste={(e) => {
          e.preventDefault();
          const html = e.clipboardData.getData("text/html");
          if (html) document.execCommand("insertHTML", false, limpiarPegado(html));
          else document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
        }}
        className="prosa max-h-[70vh] min-h-64 overflow-y-auto p-5" />
    </div>
  );
}
