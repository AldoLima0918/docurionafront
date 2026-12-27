import { useQuery } from "@tanstack/react-query";
import { Cargando, Encabezado, Fallo, Titulo } from "@/componentes/comunes";
import { FichaMiembro } from "@/componentes/tarjetas";
import { FileText } from "lucide-react";
import { lineas } from "@/config/consejo";
import { useSitio } from "@/lib/sitio";
import { publica, urlArchivo } from "@/lib/api";
import { t } from "@/lib/idioma";

export default function Consejo() {
  const sitio = useSitio();
  const actividades = lineas(sitio.actividades);
  const { data, error, refetch, isPending } = useQuery({ queryKey: ["miembros"], queryFn: publica.miembros });
  const directiva = data?.filter((m) => m.directiva) ?? [];
  const activos = data?.filter((m) => !m.directiva) ?? [];
  return (
    <>
      <Titulo>{t("El Consejo")}</Titulo>
      <Encabezado titulo={t("El Consejo")} imagen="/images/congreso.webp">{sitio.consejo_intro}</Encabezado>
      <section className="caja seccion grid gap-6 lg:grid-cols-2 lg:gap-8">
        <div className="rounded-3xl bg-siac p-8 text-white sm:p-12"><h2 className="titulo-2">{t("Misión")}</h2>{lineas(sitio.mision).map((p) => <p key={p} className="mt-4">{p}</p>)}</div>
        <div className="rounded-3xl bg-celeste p-8 text-marino-hondo sm:p-12"><h2 className="titulo-2 text-marino">{t("Visión")}</h2>{lineas(sitio.vision).map((v) => <p key={v} className="mt-4">{v}</p>)}</div>
      </section>
      <section className="sobre-marino bg-marino text-white" aria-label={t("Integrantes")}>
        <div className="caja seccion">
          {isPending ? <Cargando /> : error ? <Fallo error={error} reintentar={refetch} /> : (
            <div className="grid gap-12">
              {[{ titulo: t("Directiva"), lista: directiva }, { titulo: t("Miembros activos"), lista: activos }].filter((g) => g.lista.length).map((g) => (
                <div key={g.titulo}>
                  <h2 className="titulo-2">{g.titulo}</h2>
                  <div className="mt-7 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">{g.lista.map((m) => <FichaMiembro key={m.id} m={m} claro />)}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
      <section className="caja seccion">
        <h2 className="titulo-2 text-marino">{t("Plan de trabajo")}</h2>
        <div className="mt-8 grid gap-12 lg:grid-cols-[1.5fr_1fr] lg:gap-20">
          <dl className="divide-y divide-linea border-y border-linea">
            {sitio.plan.map((p) => (
              <div key={p.titulo} className="grid gap-1 py-5 sm:grid-cols-[12rem_1fr] sm:gap-6">
                <dt className="font-titulo text-xl font-semibold text-marino">{p.titulo}</dt><dd>{p.texto}</dd>
              </div>
            ))}
          </dl>
          {actividades.length > 0 && <div className="self-start rounded-xl bg-bruma p-7">
            <h3 className="text-2xl text-marino">{t("Actividades del año")}</h3>
            <ul className="mt-4 space-y-2">{actividades.map((a) => <li key={a} className="flex gap-3"><span aria-hidden="true" className="mt-2.5 size-2.5 shrink-0 rounded-full bg-celeste" />{a}</li>)}</ul>
          </div>}
        </div>
        {sitio.id_reglamento && <a href={urlArchivo(sitio.id_reglamento)} target="_blank" rel="noopener noreferrer" className="boton boton-linea mt-10"><FileText className="size-5" aria-hidden="true" />{t("Reglamento interno (PDF)")}</a>}
      </section>
    </>
  );
}
