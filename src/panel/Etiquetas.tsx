import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { X } from "lucide-react";
import { admin } from "@/lib/api";
import { entrada } from "./ui";

/** Temas que ya usan los artículos, para reutilizarlos sin escribirlos distinto. */
export function useTemas() {
  const { data } = useQuery({ queryKey: ["admin", "articulos"], queryFn: () => admin.listar("articulos") });
  return [...new Set((data ?? []).flatMap((a) => a.temas as string[]))].sort((a, b) => a.localeCompare(b, "es"));
}

export function Etiquetas({ id, valor, cambiar }: { id: string; valor: string[]; cambiar: (v: string[]) => void }) {
  const temas = useTemas();
  const [nuevo, setNuevo] = useState("");
  const agregar = (t: string) => { const x = t.trim(); if (x && !valor.includes(x)) cambiar([...valor, x]); setNuevo(""); };
  return (
    <div className="space-y-3">
      {valor.length > 0 && <ul className="flex flex-wrap gap-2">{valor.map((t) => <li key={t} className="inline-flex items-center rounded-lg bg-bruma pl-3 text-marino">{t}<button type="button" aria-label={`Quitar ${t}`} className="grid size-10 place-items-center hover:text-red-700" onClick={() => cambiar(valor.filter((x) => x !== t))}><X className="size-4" /></button></li>)}</ul>}
      <select id={id} className={entrada} value="" onChange={(e) => agregar(e.target.value)}>
        <option value="">Agregar un tema…</option>
        {temas.filter((t) => !valor.includes(t)).map((t) => <option key={t}>{t}</option>)}
      </select>
      <div className="flex gap-2">
        <input aria-label="Tema nuevo" placeholder="O escribe uno nuevo" maxLength={80} className={entrada} value={nuevo} onChange={(e) => setNuevo(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); agregar(nuevo); } }} />
        <button type="button" className="boton boton-linea" onClick={() => agregar(nuevo)}>Agregar</button>
      </div>
    </div>
  );
}
