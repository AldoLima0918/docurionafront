import { useState, type ReactNode } from "react";
import { CheckCircle2, CircleAlert, Languages, Upload } from "lucide-react";
import { Link } from "react-router-dom";
import { Titulo } from "@/componentes/comunes";
import { idioma, t } from "@/lib/idioma";

export const tarjeta = "rounded-2xl border border-linea bg-white shadow-sm";
export const entrada = "min-h-12 w-full min-w-0 rounded-xl border border-borde bg-white px-3.5 py-2 font-normal transition-colors hover:border-marino/50";
export const icono = "grid size-11 shrink-0 place-items-center rounded-xl text-marino transition-colors hover:bg-bruma disabled:opacity-30";

export function CabeceraPanel({ titulo, texto, children }: { titulo: string; texto?: string; children?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <Titulo>{t("Panel: {0}", titulo)}</Titulo>
      <div>
        <h1 className="titulo-2 text-marino">{titulo}</h1>
        {texto && <p className="mt-1.5 max-w-2xl text-gris">{texto}</p>}
      </div>
      {children}
    </div>
  );
}

export function Aviso({ tipo, children }: { tipo: "bien" | "mal"; children: ReactNode }) {
  const mal = tipo === "mal";
  const Icono = mal ? CircleAlert : CheckCircle2;
  return <p role={mal ? "alert" : "status"} className={`flex items-start gap-2.5 rounded-xl px-4 py-3 font-medium ${mal ? "bg-red-50 text-red-800" : "bg-siac/10 text-siac-hondo"}`}><Icono className="mt-0.5 size-5 shrink-0" aria-hidden="true" /><span>{children}</span></p>;
}

export function Estado({ publicado }: { publicado: boolean }) {
  return <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-0.5 text-base font-bold ${publicado ? "bg-siac/10 text-siac-hondo" : "bg-amber-100 text-amber-900"}`}><span className="size-2 rounded-full bg-current" aria-hidden="true" />{publicado ? t("Publicado") : t("Borrador")}</span>;
}

export function EnlaceTraducciones({ ruta, id }: { ruta: string; id: string }) {
  return <Link to={`/panel/traducciones/${ruta}/${id}`} className="boton boton-linea"><Languages className="size-5" aria-hidden="true" />{t("Traducciones")}</Link>;
}
/** Quien usa el panel en otro idioma igual escribe el contenido en español, que es el original. */
export function EscribeEnEspanol() {
  return idioma === "es" ? null : <p className="mb-5 rounded-xl bg-bruma px-4 py-3">{t("Este es el texto original: escríbelo en español. El inglés y el portugués se editan en «Traducciones».")}</p>;
}

/** Elegir o arrastrar archivos. */
export function ZonaArchivos({ id, texto, acepta, varios, ocupado, recibir }: { id: string; texto: string; acepta: string; varios?: boolean; ocupado: boolean; recibir: (f: File[]) => void }) {
  const [encima, setEncima] = useState(false);
  return (
    <label onDragOver={(e) => { e.preventDefault(); setEncima(true); }} onDragLeave={() => setEncima(false)}
      onDrop={(e) => { e.preventDefault(); setEncima(false); if (!ocupado) recibir([...e.dataTransfer.files].slice(0, varios ? undefined : 1)); }}
      className={`flex min-h-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed p-4 text-center transition-colors focus-within:outline-3 focus-within:outline-siac hover:border-marino hover:bg-bruma ${encima ? "border-siac bg-siac/10" : "border-borde bg-bruma/50"}`}>
      <span className="flex items-center gap-2 font-bold text-marino"><Upload className="size-5" aria-hidden="true" />{texto}</span>
      {!ocupado && <span className="text-base text-gris">{varios ? t("o arrástralas aquí") : t("o arrastra el archivo aquí")}</span>}
      <input id={id} type="file" multiple={varios} accept={acepta} className="sr-only" disabled={ocupado} onChange={(e) => { recibir([...(e.target.files ?? [])]); e.target.value = ""; }} />
    </label>
  );
}
