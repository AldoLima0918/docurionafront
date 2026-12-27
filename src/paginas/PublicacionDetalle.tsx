import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { EstadoDetalle, Prosa, Titulo } from "@/componentes/comunes";
import { Traducido } from "@/componentes/idioma";
import { metaPublicacion } from "@/componentes/tarjetas";
import { publica, urlArchivo } from "@/lib/api";
import { yaPaso } from "@/lib/formato";
import { t } from "@/lib/idioma";

export default function PublicacionDetalle() {
  const { slug = "" } = useParams();
  const { data: p, error, refetch } = useQuery({ queryKey: ["publicaciones", slug], queryFn: () => publica.publicacionDetalle(slug) });
  if (!p) return <EstadoDetalle error={error} reintentar={refetch} volver={{ a: "/publicaciones", texto: t("Ver noticias y publicaciones") }} />;
  return (
    <article className="mx-auto w-full max-w-3xl px-5 py-10 lg:py-14">
      <Titulo>{p.titulo}</Titulo>
      <Link to="/publicaciones" className="inline-flex min-h-11 items-center gap-2 font-bold text-marino underline-offset-4 hover:underline"><ArrowLeft className="size-5" aria-hidden="true" />{t("Noticias y publicaciones")}</Link>
      <h1 className="titulo-2 mt-5 text-marino">{p.titulo}</h1>
      <p className="mt-4 text-gris">{metaPublicacion(p)}</p>
      {p.url_inscripcion && !yaPaso(p.fecha_evento) && <a href={p.url_inscripcion} target="_blank" rel="noopener noreferrer" className="boton boton-siac mt-6">{t("Inscribirme al webinar")}</a>}
      {p.id_imagen && <img src={urlArchivo(p.id_imagen)} alt="" className="mt-8 w-full rounded-xl" />}
      <Traducido ficha={p} className="mt-10"><Prosa html={p.contenido} /></Traducido>
    </article>
  );
}
