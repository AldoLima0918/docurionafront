import { useRef, useState, type ReactNode } from "react";
import { Globe, Languages } from "lucide-react";
import type { Traduccion } from "@/lib/api";
import { cambiarIdioma, idioma, IDIOMAS, t, type Idioma } from "@/lib/idioma";

/** Muestra el código del idioma; al abrirlo aparecen los nombres completos. */
export function SelectorIdioma({ className = "" }: { className?: string }) {
  return (
    <label className={`relative inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2 font-bold transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-2 ${className}`}>
      <Globe className="size-5" aria-hidden="true" /><span aria-hidden="true">{idioma.toUpperCase()}</span>
      <select aria-label={t("Idioma")} value={idioma} onChange={(e) => cambiarIdioma(e.target.value as Idioma)} className="absolute inset-0 size-full cursor-pointer text-base text-tinta opacity-0">
        {IDIOMAS.map((i) => <option key={i.codigo} value={i.codigo} lang={i.codigo}>{i.nombre}</option>)}
      </select>
    </label>
  );
}

// Traductor incluido en algunos navegadores: trabaja en el equipo de la persona, sin costo para el Consejo.
type Traductor = { translate: (texto: string) => Promise<string> };
type FabricaTraductor = { create: (o: { sourceLanguage: string; targetLanguage: string }) => Promise<Traductor> };
const fabrica = (globalThis as { Translator?: FabricaTraductor }).Translator;

async function traducirNodos(raiz: HTMLElement) {
  const traductor = await fabrica!.create({ sourceLanguage: "es", targetLanguage: idioma });
  const paseo = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
  const nodos: Text[] = [];
  while (paseo.nextNode()) if (/\p{L}{2}/u.test(paseo.currentNode.nodeValue ?? "")) nodos.push(paseo.currentNode as Text);
  for (const n of nodos) {
    const [, antes, texto, despues] = /^(\s*)([^]*?)(\s*)$/.exec(n.nodeValue!)!;
    n.nodeValue = antes + (await traductor.translate(texto)) + despues;
  }
}

/** Contenido de una ficha con el aviso de su traducción. En español no agrega nada. */
export function Traducido({ ficha, className, hijos, children }: { ficha: { traduccion?: Traduccion }; className?: string; hijos?: string; children: ReactNode }) {
  const { traduccion } = ficha;
  const contenido = useRef<HTMLDivElement>(null);
  const [paso, setPaso] = useState<"espera" | "traduciendo" | "listo" | "fallo">("espera");
  const enEspanol = traduccion?.estado === "pendiente" && paso !== "listo";
  const traducir = async () => {
    setPaso("traduciendo");
    try { await traducirNodos(contenido.current!); setPaso("listo"); } catch { setPaso("fallo"); }
  };
  if (!children && !traduccion) return null;
  const aviso = traduccion && (paso === "listo" ? t("Traducido por tu navegador. El original está en español.")
    : traduccion.estado === "pendiente" ? t("Este contenido todavía está solo en español.")
    : traduccion.estado === "parcial" ? t("Una parte de este contenido todavía está en español.")
    : traduccion.automatica ? t("Traducción automática. El original está en español.") : "");
  return (
    <div className={className}>
      {aviso && (
        <div className={`mb-8 flex flex-wrap items-center gap-x-4 gap-y-1 text-base text-gris ${enEspanol ? "rounded-xl bg-bruma px-4 py-3 text-tinta" : ""}`}>
          <p role="status" className="flex items-center gap-2"><Languages className="size-5 shrink-0" aria-hidden="true" />{paso === "traduciendo" ? t("Traduciendo… la primera vez puede tardar.") : paso === "fallo" ? t("Tu navegador no pudo traducirlo.") : aviso}</p>
          {enEspanol && fabrica && paso !== "traduciendo" && <button type="button" className="enlace min-h-11" onClick={traducir}>{t("Traducir con mi navegador")}</button>}
        </div>
      )}
      <div ref={contenido} className={hijos} lang={enEspanol ? "es" : undefined}>{children}</div>
    </div>
  );
}
