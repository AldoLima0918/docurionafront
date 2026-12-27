import type { MouseEvent, ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { contenidoParaVer, ErrorApi } from "@/lib/api";
import { BordeCurva } from "./CurvaSesion";
import { NOMBRE } from "@/config/consejo";
import { t } from "@/lib/idioma";

export function Titulo({ children }: { children?: string }) {
  return <title>{children ? `${children} · ${NOMBRE}` : `${NOMBRE} · SIAC`}</title>;
}

export function Encabezado({ titulo, imagen, antes, children }: { titulo: string; imagen?: string; antes?: ReactNode; children?: ReactNode }) {
  return (
    <div className="sobre-marino relative isolate overflow-hidden bg-marino text-white after:absolute after:inset-x-0 after:-bottom-px after:h-[3px] after:bg-white">
      {imagen && (
        <div className="absolute inset-y-0 right-0 -z-10 w-full overflow-hidden md:w-3/5 md:mask-[linear-gradient(to_right,transparent,#000_4px)]">
          <img src={imagen} alt="" className="entra-foto size-full object-cover object-[50%_30%]" />
          <div className="absolute -inset-px bg-marino/80 md:bg-transparent md:bg-linear-to-r md:from-marino md:from-5% md:via-marino/60 md:via-45% md:to-marino/10" />
        </div>
      )}
      <div className="caja pb-8 pt-14 lg:pb-12 lg:pt-20">
        {antes}
        <h1 className="titulo-1 max-w-3xl">{titulo}</h1>
        {children && <div className="mt-5 max-w-xl text-xl text-white/90">{children}</div>}
      </div>
      <BordeCurva />
    </div>
  );
}

/** Enlace interno o externo según la dirección. */
export function Enlazado({ url, className, children }: { url: string; className?: string; children: ReactNode }) {
  return url.startsWith("/") ? <Link to={url} className={className}>{children}</Link> : <a href={url} target="_blank" rel="noopener noreferrer" className={className}>{children}</a>;
}

/** Contenido ya saneado por el servidor. Los enlaces a este sitio navegan sin recargar la página. */
export function Prosa({ html }: { html: string }) {
  const navegar = useNavigate();
  const abrir = (e: MouseEvent) => {
    const a = (e.target as Element).closest("a");
    const ruta = a?.getAttribute("href") ?? "";
    if (!ruta.startsWith("/") || a?.target || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    // Un enlace guardado desde el sitio en otro idioma lleva a la misma página en el actual.
    navegar(ruta.replace(/^\/(?:en|pt)(?=\/|$)/, "") || "/");
  };
  return <div className="prosa" onClick={abrir} dangerouslySetInnerHTML={{ __html: contenidoParaVer(html) }} />;
}

export function Cargando() {
  return <p role="status" className="py-16 text-center text-gris">{t("Cargando…")}</p>;
}

export function Fallo({ error, reintentar }: { error: Error; reintentar?: () => void }) {
  return (
    <div role="alert" className="rounded-lg border border-linea bg-white p-6 text-tinta">
      <p className="font-bold">{t("No pudimos cargar esta información.")}</p>
      <p className="mt-1 text-gris">{error.message}</p>
      {reintentar && <button type="button" className="boton boton-linea mt-4" onClick={reintentar}>{t("Volver a intentar")}</button>}
    </div>
  );
}

export function NoEncontrada({ texto = t("Esta página no existe o cambió de lugar."), volver = { a: "/", texto: t("Ir al inicio") } }) {
  return (
    <div className="caja seccion">
      <Titulo>{t("Página no encontrada")}</Titulo>
      <h1 className="titulo-2 text-marino">{t("No encontramos lo que buscas")}</h1>
      <p className="mt-3 text-gris">{texto}</p>
      <Link to={volver.a} className="boton boton-siac mt-6">{volver.texto}</Link>
    </div>
  );
}

/** Estados de una página de detalle. */
export function EstadoDetalle({ error, reintentar, volver }: { error: Error | null; reintentar: () => void; volver: { a: string; texto: string } }) {
  if (!error) return <Cargando />;
  if (error instanceof ErrorApi && error.estado === 404) return <NoEncontrada texto={t("Es posible que se haya retirado.")} volver={volver} />;
  return <div className="caja seccion"><Fallo error={error} reintentar={reintentar} /></div>;
}

export function Filtro<T extends string>({ nombre, opciones, valor, cambiar }: { nombre: string; opciones: { valor: T; texto: string }[]; valor: T; cambiar: (v: T) => void }) {
  return (
    <div role="group" aria-label={nombre} className="flex flex-wrap gap-2">
      {opciones.map((o) => (
        <button key={o.valor} type="button" aria-pressed={valor === o.valor} onClick={() => cambiar(o.valor)}
          className={`min-h-11 rounded-lg border-[1.5px] px-4 font-medium transition-colors ${valor === o.valor ? "border-marino bg-marino text-white" : "border-linea bg-white text-marino hover:border-marino"}`}>
          {o.texto}
        </button>
      ))}
    </div>
  );
}
