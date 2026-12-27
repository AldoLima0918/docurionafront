import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, ArrowLeft, ArrowRight, Plus, Trash2 } from "lucide-react";
import { admin, urlArchivo, type Foto } from "@/lib/api";
import { mover } from "./mover";
import type { Campo } from "./secciones";
import { entrada, icono, ZonaArchivos } from "./ui";

export function Fotos({ id, valor, cambiar }: { id: string; valor: Foto[]; cambiar: (v: Foto[]) => void }) {
  const [avance, setAvance] = useState("");
  const [errores, setErrores] = useState<string[]>([]);
  // Durante la subida se pueden seguir editando leyendas: se agrega siempre sobre la lista más reciente.
  const actual = useRef(valor);
  actual.current = valor;
  const subir = async (archivos: File[]) => {
    const fallas: string[] = [];
    for (const [i, f] of archivos.entries()) {
      setAvance(`Subiendo ${i + 1} de ${archivos.length}…`);
      try {
        if (!f.type.startsWith("image/")) throw new Error("no es una imagen.");
        const r = await admin.subir(f);
        actual.current = [...actual.current, { id_imagen: r.id, leyenda: "" }];
        cambiar(actual.current);
      } catch (e) { fallas.push(`${f.name}: ${(e as Error).message}`); }
    }
    setErrores(fallas);
    setAvance("");
  };
  return (
    <div>
      <ZonaArchivos id={id} varios acepta="image/*" ocupado={!!avance} recibir={subir} texto={avance || "Agregar fotos"} />
      {errores.length > 0 && <ul role="alert" className="mt-3 text-red-700">{errores.map((e) => <li key={e}>{e}</li>)}</ul>}
      <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {valor.map((f, i) => (
          <li key={f.id_imagen} className="rounded-xl border border-linea p-3">
            <img src={urlArchivo(f.id_imagen)} alt="" className="aspect-[4/3] w-full rounded-md object-cover" />
            <input aria-label={`Leyenda de la foto ${i + 1}`} placeholder="Leyenda" maxLength={300} value={f.leyenda} onChange={(e) => cambiar(valor.map((x, n) => (n === i ? { ...x, leyenda: e.target.value } : x)))} className={`${entrada} mt-3`} />
            <div className="mt-1 flex justify-between">
              <span className="flex">
                <button type="button" className={icono} disabled={i === 0} aria-label={`Mover antes la foto ${i + 1}`} onClick={() => cambiar(mover(valor, i, -1))}><ArrowLeft className="size-5" /></button>
                <button type="button" className={icono} disabled={i === valor.length - 1} aria-label={`Mover después la foto ${i + 1}`} onClick={() => cambiar(mover(valor, i, 1))}><ArrowRight className="size-5" /></button>
              </span>
              <button type="button" className={`${icono} hover:text-red-700`} aria-label={`Quitar la foto ${i + 1}`} onClick={() => cambiar(valor.filter((_, n) => n !== i))}><Trash2 className="size-5" /></button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Pares({ campo, valor, cambiar }: { campo: Campo; valor: Record<string, string>[]; cambiar: (v: Record<string, string>[]) => void }) {
  const columnas = campo.columnas!;
  return (
    <div>
      <ul className="space-y-3">
        {valor.map((fila, i) => (
          <li key={i} className="flex flex-wrap items-start gap-2 rounded-xl border border-linea p-3">
            {columnas.map((c) => {
              const comun = { "aria-label": `${c.etiqueta} ${i + 1}`, placeholder: c.tipo === "url" ? "https://" : c.etiqueta, value: fila[c.nombre] ?? "", className: entrada };
              const editar = (t: string) => cambiar(valor.map((x, n) => (n === i ? { ...x, [c.nombre]: t } : x)));
              return <div key={c.nombre} className={`min-w-48 ${c.tipo ? "flex-[2]" : "flex-1"}`}>{c.tipo === "parrafo" ? <textarea rows={2} {...comun} onChange={(e) => editar(e.target.value)} /> : <input type={c.tipo === "url" ? "url" : "text"} {...comun} onChange={(e) => editar(e.target.value)} />}</div>;
            })}
            <span className="flex">
              <button type="button" className={icono} disabled={i === 0} aria-label={`Subir la fila ${i + 1}`} onClick={() => cambiar(mover(valor, i, -1))}><ArrowUp className="size-5" /></button>
              <button type="button" className={icono} disabled={i === valor.length - 1} aria-label={`Bajar la fila ${i + 1}`} onClick={() => cambiar(mover(valor, i, 1))}><ArrowDown className="size-5" /></button>
              <button type="button" className={`${icono} hover:text-red-700`} aria-label={`Quitar la fila ${i + 1}`} onClick={() => cambiar(valor.filter((_, n) => n !== i))}><Trash2 className="size-5" /></button>
            </span>
          </li>
        ))}
      </ul>
      <button type="button" className="boton boton-linea mt-3" onClick={() => cambiar([...valor, Object.fromEntries(columnas.map((c) => [c.nombre, ""]))])}><Plus className="size-5" aria-hidden="true" />Agregar</button>
    </div>
  );
}
