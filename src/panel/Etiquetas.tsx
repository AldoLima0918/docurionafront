import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { X } from "lucide-react";
import { admin } from "@/lib/api";
import { entrada } from "./ui";
import { local, t } from "@/lib/idioma";

/** Temas que ya usan los artículos, para reutilizarlos sin escribirlos distinto. */
export function useTemas() {
  const { data } = useQuery({ queryKey: ["admin", "articulos"], queryFn: () => admin.listar("articulos") });
  return [...new Set((data ?? []).flatMap((a) => a.temas as string[]))].sort((a, b) => a.localeCompare(b, local));
}

export function Etiquetas({ id, valor, cambiar }: { id: string; valor: string[]; cambiar: (v: string[]) => void }) {
  const temas = useTemas();
  const [nuevo, setNuevo] = useState("");
  const agregar = (texto: string) => { const x = texto.trim(); if (x && !valor.includes(x)) cambiar([...valor, x]); setNuevo(""); };
  return (
    <div className="space-y-3">
      {valor.length > 0 && <ul className="flex flex-wrap gap-2">{valor.map((tema) => <li key={tema} className="inline-flex items-center rounded-lg bg-bruma pl-3 text-marino">{tema}<button type="button" aria-label={t("Quitar {0}", tema)} className="grid size-10 place-items-center hover:text-red-700" onClick={() => cambiar(valor.filter((x) => x !== tema))}><X className="size-4" /></button></li>)}</ul>}
      <select id={id} className={entrada} value="" onChange={(e) => agregar(e.target.value)}>
        <option value="">{t("Agregar un tema…")}</option>
        {temas.filter((x) => !valor.includes(x)).map((x) => <option key={x}>{x}</option>)}
      </select>
      <div className="flex gap-2">
        <input aria-label={t("Tema nuevo")} placeholder={t("O escribe uno nuevo")} maxLength={80} className={entrada} value={nuevo} onChange={(e) => setNuevo(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); agregar(nuevo); } }} />
        <button type="button" className="boton boton-linea" onClick={() => agregar(nuevo)}>{t("Agregar")}</button>
      </div>
    </div>
  );
}
