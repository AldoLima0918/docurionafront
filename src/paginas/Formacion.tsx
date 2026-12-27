import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Cargando, Encabezado, Fallo, Filtro, Titulo } from "@/componentes/comunes";
import { TarjetaFormacion } from "@/componentes/tarjetas";
import { publica, type TipoFormacion } from "@/lib/api";
import { terminado, TIPOS } from "@/lib/formato";
import { useSitio } from "@/lib/sitio";
import { local, t } from "@/lib/idioma";

export default function Formacion() {
  const { correo } = useSitio();
  const [parametros, setParametros] = useSearchParams();
  const pedido = parametros.get("tipo") ?? "";
  const tipo = (pedido in TIPOS ? pedido : "") as TipoFormacion | "";
  const { data, error, refetch, isPending } = useQuery({ queryKey: ["formacion"], queryFn: publica.formacion });
  const lista = (data ?? []).filter((f) => !tipo || f.tipo === tipo);
  const grupos = [
    { titulo: t("Convocatorias vigentes"), lista: lista.filter((f) => !terminado(f)) },
    { titulo: t("Ediciones anteriores"), lista: lista.filter(terminado) },
  ].filter((g) => g.lista.length);
  return (
    <>
      <Titulo>{t("Formación")}</Titulo>
      <Encabezado titulo={t("Formación")} imagen="/images/entrenamiento.webp">{t("Cursos, diplomados y maestrías para profesionales de la rehabilitación cardíaca.")}</Encabezado>
      <div className="caja seccion">
        {isPending ? <Cargando /> : error ? <Fallo error={error} reintentar={refetch} /> : (
          <>
            {data.length > 0 && <Filtro nombre={t("Tipo de formación")} valor={tipo} cambiar={(v) => setParametros(v ? { tipo: v } : {}, { replace: true })}
              opciones={[{ valor: "", texto: t("Todo") }, ...Object.entries(TIPOS).map(([valor, x]) => ({ valor: valor as TipoFormacion, texto: x.varios }))]} />}
            {grupos.map((g) => (
              <section key={g.titulo} className="mt-10">
                <h2 className="titulo-2 text-marino">{g.titulo}</h2>
                <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">{g.lista.map((f) => <TarjetaFormacion key={f.id} f={f} nivel="h3" />)}</div>
              </section>
            ))}
            {!grupos.length && (
              <div className={data.length ? "mt-10" : ""}>
                <h2 className="titulo-2 text-marino">{tipo && data.length ? t("Por ahora no hay {0}", TIPOS[tipo].varios.toLocaleLowerCase(local)) : t("Pronto abriremos convocatorias")}</h2>
                <p className="mt-3 max-w-2xl">{t("Las fechas, los requisitos y la inscripción se publicarán en esta página. Si quieres más información, escríbenos.")}</p>
                <a href={`mailto:${correo}?subject=${encodeURIComponent(t("Consulta sobre formación"))}`} className="boton boton-siac mt-6">{t("Escribir al Consejo")}</a>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
