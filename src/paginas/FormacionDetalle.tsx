import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, FileText } from "lucide-react";
import { Encabezado, EstadoDetalle, Prosa, Titulo } from "@/componentes/comunes";
import { Traducido } from "@/componentes/idioma";
import { publica, urlArchivo } from "@/lib/api";
import { fechaLarga, MODALIDADES, terminado, TIPOS } from "@/lib/formato";
import { useSitio } from "@/lib/sitio";
import { t } from "@/lib/idioma";

export default function FormacionDetalle() {
  const { correo } = useSitio();
  const { slug = "" } = useParams();
  const { data: f, error, refetch } = useQuery({ queryKey: ["formacion", slug], queryFn: () => publica.formacionDetalle(slug) });
  if (!f) return <EstadoDetalle error={error} reintentar={refetch} volver={{ a: "/formacion", texto: t("Ver toda la oferta") }} />;
  const fin = terminado(f);
  const datos = [
    [t("Fecha de inicio"), f.fecha_inicio ? fechaLarga(f.fecha_inicio) : t("Por confirmar")],
    [t("Fecha de cierre"), f.fecha_fin && fechaLarga(f.fecha_fin)],
    [t("Modalidad"), MODALIDADES[f.modalidad]],
    [t("Duración"), f.duracion],
    [t("Docentes"), f.docentes],
    [t("Certifica"), f.institucion],
    [t("Inversión"), f.inversion],
  ].filter(([, v]) => v);
  return (
    <article>
      <Titulo>{f.titulo}</Titulo>
      <Encabezado titulo={f.titulo} imagen={f.id_imagen ? urlArchivo(f.id_imagen) : "/images/entrenamiento.webp"} antes={<>
        <Link to="/formacion" className="inline-flex min-h-11 items-center gap-2 font-bold underline-offset-4 hover:underline"><ArrowLeft className="size-5" aria-hidden="true" />{t("Formación")}</Link>
        <p className="mb-2 mt-4 text-xl font-bold text-celeste">{TIPOS[f.tipo].uno}</p>
      </>}>{f.resumen}</Encabezado>
      <div className="caja grid gap-10 py-12 lg:grid-cols-[1fr_22rem] lg:gap-16 lg:py-16">
        <aside className="self-start rounded-xl border border-linea p-6 lg:sticky lg:top-28 lg:order-2">
          <dl className="space-y-3">{datos.map(([k, v]) => <div key={k}><dt className="text-base text-gris">{k}</dt><dd className="font-bold leading-snug">{v}</dd></div>)}</dl>
          <div className="mt-6 grid gap-3">
            {fin ? <p className="rounded-lg bg-bruma p-4">{t("Esta edición ya finalizó.")}</p>
              : f.url_inscripcion ? <a href={f.url_inscripcion} target="_blank" rel="noopener noreferrer" className="boton boton-siac">{t("Inscribirme")}</a>
              : <a href={`mailto:${correo}?subject=${encodeURIComponent(t("Inscripción: {0}", f.titulo))}`} className="boton boton-siac">{t("Pedir información")}</a>}
            {f.id_pdf && <a href={urlArchivo(f.id_pdf)} target="_blank" rel="noopener noreferrer" className="boton boton-linea"><FileText className="size-5" aria-hidden="true" />{t("Ver programa (PDF)")}</a>}
          </div>
        </aside>
        <div className="min-w-0 max-w-3xl">
          <Traducido ficha={f}>{f.contenido ? <Prosa html={f.contenido} /> : <p className="text-gris">{t("Pronto publicaremos el programa completo.")}</p>}</Traducido>
        </div>
      </div>
    </article>
  );
}
