import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ChevronLeft, ChevronRight, X } from "lucide-react";
import { Cargando, Encabezado, EstadoDetalle, Fallo, Titulo } from "@/componentes/comunes";
import { TarjetaAlbum } from "@/componentes/tarjetas";
import { publica, urlArchivo, type Foto } from "@/lib/api";
import { fechaLarga } from "@/lib/formato";
import { t } from "@/lib/idioma";

export default function Galeria() {
  const { data, error, refetch, isPending } = useQuery({ queryKey: ["albumes"], queryFn: publica.albumes });
  return (
    <>
      <Titulo>{t("Galería")}</Titulo>
      <Encabezado titulo={t("Galería")} imagen="/images/portada.webp">{t("Fotos de las actividades del Consejo.")}</Encabezado>
      <div className="caja seccion">
        {isPending ? <Cargando /> : error ? <Fallo error={error} reintentar={refetch} /> : data.length ? (
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">{data.map((a) => <TarjetaAlbum key={a.id} a={a} />)}</div>
        ) : <p className="font-titulo text-2xl font-semibold text-marino">{t("Todavía no hay fotos publicadas")}</p>}
      </div>
    </>
  );
}

function Visor({ fotos, indice, mover, cerrar }: { fotos: Foto[]; indice: number; mover: (n: number) => void; cerrar: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);
  const ir = (n: number) => mover((indice + n + fotos.length) % fotos.length);
  const boton = "grid size-12 shrink-0 place-items-center rounded-lg text-white hover:bg-white/15";
  const foto = fotos[indice];
  return (
    <dialog ref={ref} aria-label={t("Foto ampliada")} onClose={cerrar} onKeyDown={(e) => { if (e.key === "ArrowLeft") ir(-1); if (e.key === "ArrowRight") ir(1); }}
      className="sobre-marino m-0 h-dvh max-h-none w-screen max-w-none bg-marino-hondo text-white">
      <div className="flex h-full flex-col p-3 sm:p-5">
        <div className="flex items-center justify-between"><p>{t("{0} de {1}", indice + 1, fotos.length)}</p><button type="button" className={boton} aria-label={t("Cerrar")} onClick={cerrar}><X /></button></div>
        <img src={urlArchivo(foto.id_imagen)} alt={foto.leyenda || t("Foto {0}", indice + 1)} className="min-h-0 w-full flex-1 object-contain py-3" />
        <div className="flex items-center justify-between gap-4">
          <button type="button" className={boton} aria-label={t("Foto anterior")} onClick={() => ir(-1)}><ChevronLeft /></button>
          <p className="text-center" aria-live="polite">{foto.leyenda}</p>
          <button type="button" className={boton} aria-label={t("Foto siguiente")} onClick={() => ir(1)}><ChevronRight /></button>
        </div>
      </div>
    </dialog>
  );
}

export function AlbumDetalle() {
  const { slug = "" } = useParams();
  const [abierta, setAbierta] = useState<number | null>(null);
  const { data: a, error, refetch } = useQuery({ queryKey: ["albumes", slug], queryFn: () => publica.albumDetalle(slug) });
  if (!a) return <EstadoDetalle error={error} reintentar={refetch} volver={{ a: "/galeria", texto: t("Ver la galería") }} />;
  return (
    <div className="caja py-10 lg:py-14">
      <Titulo>{a.titulo}</Titulo>
      <Link to="/galeria" className="inline-flex min-h-11 items-center gap-2 font-bold text-marino underline-offset-4 hover:underline"><ArrowLeft className="size-5" aria-hidden="true" />{t("Galería")}</Link>
      <h1 className="titulo-2 mt-5 text-marino">{a.titulo}</h1>
      <p className="mt-2 text-gris">{fechaLarga(a.fecha)}</p>
      {a.descripcion && <p className="mt-4 max-w-3xl">{a.descripcion}</p>}
      <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        {a.fotos.map((f, i) => (
          <li key={`${f.id_imagen}-${i}`}>
            <button type="button" className="block w-full overflow-hidden rounded-lg" aria-label={f.leyenda ? t("Ampliar: {0}", f.leyenda) : t("Ampliar la foto {0}", i + 1)} onClick={() => setAbierta(i)}>
              <img src={urlArchivo(f.id_imagen)} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover transition-opacity hover:opacity-85" />
            </button>
          </li>
        ))}
      </ul>
      {abierta !== null && <Visor fotos={a.fotos} indice={abierta} mover={setAbierta} cerrar={() => setAbierta(null)} />}
    </div>
  );
}
