import { useId, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, FileText, Trash2 } from "lucide-react";
import { Cargando, Fallo } from "@/componentes/comunes";
import { admin, urlArchivo, type Bloque, type Foto, type Registro } from "@/lib/api";
import { Bloques } from "./Bloques";
import { Editor } from "./Editor";
import { Etiquetas } from "./Etiquetas";
import { Fotos, Pares } from "./listas";
import { useCambiosPendientes } from "./cambios";
import type { Campo, Seccion } from "./secciones";
import { Aviso, CabeceraPanel, EnlaceTraducciones, entrada, EscribeEnEspanol, icono, tarjeta, ZonaArchivos } from "./ui";
import { t } from "@/lib/idioma";

type Datos = Record<string, unknown>;

function Subida({ id, campo, valor, cambiar }: { id: string; campo: Campo; valor: string | null; cambiar: (v: string | null) => void }) {
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState("");
  const pdf = campo.tipo === "pdf";
  const subir = async ([f]: File[]) => {
    if (!f) return;
    setError("");
    if (pdf && f.type !== "application/pdf") return setError(t("Elige un archivo PDF."));
    if (!pdf && !f.type.startsWith("image/")) return setError(t("Elige una imagen."));
    setOcupado(true);
    try { cambiar((await admin.subir(f)).id); }
    catch (e) { setError((e as Error).message); }
    finally { setOcupado(false); }
  };
  return (
    <div className="space-y-3">
      {valor && (
        <div className={pdf ? "flex items-center justify-between gap-2 rounded-xl bg-bruma pl-4" : "relative"}>
          {pdf ? <a href={urlArchivo(valor)} target="_blank" rel="noopener noreferrer" className="enlace inline-flex items-center gap-2"><FileText className="size-5" aria-hidden="true" />{t("Ver el PDF")}</a>
            : <img src={urlArchivo(valor)} alt={t("Imagen actual")} className="max-h-72 w-full rounded-xl bg-bruma object-contain" />}
          <button type="button" className={`${icono} hover:text-red-700 ${pdf ? "" : "absolute right-2 top-2 bg-white shadow-sm"}`} aria-label={pdf ? t("Quitar el PDF") : t("Quitar la imagen")} title={t("Quitar")} onClick={() => cambiar(null)}><Trash2 className="size-5" /></button>
        </div>
      )}
      <ZonaArchivos id={id} acepta={pdf ? "application/pdf" : "image/*"} ocupado={ocupado} recibir={subir} texto={ocupado ? t("Subiendo…") : pdf ? (valor ? t("Cambiar PDF") : t("Subir PDF")) : valor ? t("Cambiar imagen") : t("Subir imagen")} />
      {error && <p role="alert" className="text-red-700">{error}</p>}
    </div>
  );
}

export function CampoFormulario({ campo, valor, cambiar }: { campo: Campo; valor: unknown; cambiar: (v: unknown) => void }) {
  const id = useId();
  const comun = { id, required: campo.obligatorio, "aria-describedby": campo.ayuda ? `${id}-a` : undefined, className: entrada };
  const texto = (valor ?? "") as string;
  let control;
  if (campo.tipo === "logico") {
    return <label className="flex min-h-12 items-center gap-3 self-center font-bold"><input type="checkbox" className="size-5 accent-siac" checked={valor === true} onChange={(e) => cambiar(e.target.checked)} />{campo.etiqueta}</label>;
  } else if (campo.tipo === "opcion") {
    control = <select {...comun} value={texto} onChange={(e) => cambiar(e.target.value)}>{campo.opciones!.map(([v, nombre]) => <option key={v} value={v}>{nombre}</option>)}</select>;
  } else if (campo.tipo === "parrafo") {
    control = <textarea {...comun} rows={campo.filas ?? 3} maxLength={campo.max} value={texto} onChange={(e) => cambiar(e.target.value)} />;
  } else if (campo.tipo === "lineas") {
    control = <textarea {...comun} rows={campo.filas ?? 4} value={((valor ?? []) as string[]).join("\n")} onChange={(e) => cambiar(e.target.value ? e.target.value.split("\n") : [])} />;
  } else if (campo.tipo === "fotos") {
    control = <Fotos id={id} valor={(valor ?? []) as Foto[]} cambiar={cambiar} />;
  } else if (campo.tipo === "pares") {
    control = <Pares campo={campo} valor={(valor ?? []) as Record<string, string>[]} cambiar={cambiar} />;
  } else if (campo.tipo === "etiquetas") {
    control = <Etiquetas id={id} valor={(valor ?? []) as string[]} cambiar={cambiar} />;
  } else if (campo.tipo === "bloques") {
    control = <Bloques id={id} valor={(valor ?? []) as Bloque[]} cambiar={cambiar} />;
  } else if (campo.tipo === "contenido") {
    control = <Editor id={id} valor={texto} cambiar={cambiar} />;
  } else if (campo.tipo === "imagen" || campo.tipo === "pdf") {
    control = <Subida id={id} campo={campo} valor={(valor as string) || null} cambiar={cambiar} />;
  } else {
    const tipo = { fecha: "date", enlace: "url", numero: "number", texto: "text" }[campo.tipo];
    control = <><input {...comun} list={campo.sugerencias && `${id}-s`} type={tipo} maxLength={campo.max} value={campo.tipo === "numero" ? String(valor ?? 0) : texto} placeholder={campo.tipo === "enlace" ? "https://" : undefined}
      onChange={(e) => cambiar(campo.tipo === "numero" ? e.target.value : e.target.value || (campo.tipo === "texto" ? "" : null))} />{campo.sugerencias && <datalist id={`${id}-s`}>{campo.sugerencias.map((s) => <option key={s} value={s} />)}</datalist>}</>;
  }
  return (
    <div className={campo.ancho ? "sm:col-span-2" : ""}>
      <label id={`${id}-e`} htmlFor={["contenido", "pares", "bloques"].includes(campo.tipo) ? undefined : id} className="mb-1.5 block font-bold">{campo.etiqueta}{campo.obligatorio && <span className="font-normal text-gris">{" "}{t("(obligatorio)")}</span>}</label>
      {control}
      {campo.ayuda && <p id={`${id}-a`} className="mt-1.5 text-base text-gris">{campo.ayuda}</p>}
    </div>
  );
}

function Cuerpo({ seccion, id, inicial }: { seccion: Seccion; id: string | null; inicial: Datos }) {
  const [datos, setDatos] = useState(inicial);
  const [cambios, setCambios] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const navegar = useNavigate();
  const consultas = useQueryClient();
  const lista = `/panel/${seccion.ruta}`;

  useCambiosPendientes(cambios);

  const guardar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const accion = ((e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null)?.value;
    const visibles = Object.fromEntries(seccion.campos.map((c) => [c.nombre, c.si && !c.si(datos) ? null : c.tipo === "numero" ? Number(datos[c.nombre] || 0) : c.tipo === "lineas" ? (datos[c.nombre] as string[]).map((l) => l.trim()).filter(Boolean) : datos[c.nombre]]));
    setGuardando(true);
    setError("");
    try {
      await admin.guardar(seccion.ruta, id, { ...visibles, ...(seccion.publica && { publicado: accion === "publicar" }) });
      await consultas.invalidateQueries();
      navegar(lista, { state: { aviso: seccion.publica ? (accion === "publicar" ? t("Publicado en el sitio.") : t("Guardado como borrador. No se ve en el sitio.")) : t("Cambios guardados.") } });
    } catch (err) {
      setError((err as Error).message);
      setGuardando(false);
    }
  };
  const publicado = inicial.publicado === true;
  const campos = seccion.campos.filter((c) => !c.si || c.si(datos));
  const lado = campos.filter((c) => c.lado);
  const pintar = (c: Campo) => <CampoFormulario key={c.nombre} campo={c} valor={datos[c.nombre]} cambiar={(v) => { setCambios(true); setDatos((d) => ({ ...d, [c.nombre]: v })); }} />;
  return (
    // Enter en un campo no debe publicar por accidente.
    <form onSubmit={guardar} onKeyDown={(e) => { if (e.key === "Enter" && e.target instanceof HTMLInputElement) e.preventDefault(); }}>
      <div className={lado.length ? "grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]" : ""}>
        <div className={`${tarjeta} grid gap-6 p-5 sm:grid-cols-2 sm:p-7`}>{campos.filter((c) => !c.lado).map(pintar)}</div>
        {lado.length > 0 && <div className={`${tarjeta} grid gap-6 p-5 sm:p-6 max-xl:sm:grid-cols-2`}>{lado.map((c) => pintar({ ...c, ancho: false }))}</div>}
      </div>
      <div className={`${tarjeta} sticky bottom-3 z-20 mt-6 space-y-3 p-3 shadow-lg sm:px-5`}>
        {error && <Aviso tipo="mal">{error}</Aviso>}
        <div className="flex flex-wrap gap-3">
          <button className="boton boton-siac" value="publicar" disabled={guardando}>{guardando ? t("Guardando…") : !seccion.publica ? t("Guardar") : publicado ? t("Guardar cambios") : t("Publicar")}</button>
          {seccion.publica && <button className="boton boton-linea" value="borrador" disabled={guardando}>{publicado ? t("Retirar del sitio") : t("Guardar borrador")}</button>}
          <Link to={lista} className="boton text-gris hover:text-marino">{t("Cancelar")}</Link>
        </div>
      </div>
    </form>
  );
}

export function Formulario({ seccion }: { seccion: Seccion }) {
  const { id = null } = useParams();
  // Siempre se pide de nuevo: editar una copia antigua podría pisar cambios recientes.
  const { data, error, refetch, isFetching } = useQuery({ queryKey: ["admin", seccion.ruta, id], queryFn: () => admin.obtener(seccion.ruta, id!), enabled: id !== null, staleTime: 0, gcTime: 0, refetchOnWindowFocus: false, refetchOnReconnect: false });
  // «Consultas» abre el formulario con la pregunta ya escrita.
  const previo = (useLocation().state as { inicial?: Datos } | null)?.inicial;
  const nuevo: Datos = { ...Object.fromEntries(seccion.campos.map((c) => [c.nombre, c.inicial ?? (["texto", "parrafo", "contenido"].includes(c.tipo) ? "" : null)])), ...previo };
  const titulo = id ? t("Editar {0}", seccion.singular) : seccion.nuevo;
  return (
    <>
      <Link to={`/panel/${seccion.ruta}`} className="mb-2 inline-flex min-h-11 items-center gap-2 font-bold text-marino hover:underline"><ArrowLeft className="size-5" aria-hidden="true" />{seccion.titulo}</Link>
      <CabeceraPanel titulo={titulo}>{id && <EnlaceTraducciones ruta={seccion.ruta} id={id} />}</CabeceraPanel>
      <EscribeEnEspanol />
      {!id ? <Cuerpo key="nuevo" seccion={seccion} id={null} inicial={nuevo} />
        : error ? <Fallo error={error} reintentar={refetch} />
        : !data || isFetching ? <Cargando />
        : <Cuerpo key={id} seccion={seccion} id={id} inicial={data as Registro} />}
    </>
  );
}
