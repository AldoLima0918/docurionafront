import { useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Cargando, Fallo } from "@/componentes/comunes";
import { SITIO_INICIAL } from "@/config/consejo";
import { admin } from "@/lib/api";
import { CampoFormulario } from "./Formulario";
import { useCambiosPendientes } from "./cambios";
import { CAMPOS_SITIO } from "./secciones";
import { Aviso, CabeceraPanel, EnlaceTraducciones, EscribeEnEspanol, tarjeta } from "./ui";
import { t } from "@/lib/idioma";

function Cuerpo({ inicial }: { inicial: Record<string, unknown> }) {
  const [datos, setDatos] = useState(inicial);
  const [cambios, setCambios] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [listo, setListo] = useState(false);
  const consultas = useQueryClient();
  useCambiosPendientes(cambios);
  const guardar = async (e: FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    setError("");
    try {
      await admin.guardarSitio(datos);
      setCambios(false);
      setListo(true);
      await consultas.invalidateQueries({ queryKey: ["sitio"] });
    } catch (err) { setError((err as Error).message); }
    finally { setGuardando(false); }
  };
  return (
    <form onSubmit={guardar} onKeyDown={(e) => { if (e.key === "Enter" && e.target instanceof HTMLInputElement) e.preventDefault(); }}>
      {CAMPOS_SITIO.map((g) => (
        <section key={g.titulo} aria-label={g.titulo} className={`${tarjeta} mb-6 p-5 sm:p-7`}>
          <h2 className="mb-6 text-2xl text-marino">{g.titulo}</h2>
          <div className="grid gap-6 sm:grid-cols-2">
            {g.campos.map((c) => <CampoFormulario key={c.nombre} campo={c} valor={datos[c.nombre]} cambiar={(v) => { setCambios(true); setListo(false); setDatos((d) => ({ ...d, [c.nombre]: v })); }} />)}
          </div>
        </section>
      ))}
      <div className={`${tarjeta} sticky bottom-3 z-20 flex flex-wrap items-center gap-4 p-3 shadow-lg sm:px-5`}>
        {error && <div className="w-full"><Aviso tipo="mal">{error}</Aviso></div>}
        <button className="boton boton-siac" disabled={guardando}>{guardando ? t("Guardando…") : t("Guardar cambios")}</button>
        {listo && <p role="status" className="font-bold text-siac-hondo">{t("Cambios guardados. Ya se ven en el sitio.")}</p>}
      </div>
    </form>
  );
}

export function TextosSitio() {
  const { data, error, refetch, isFetching } = useQuery({ queryKey: ["admin", "sitio"], queryFn: admin.sitio, staleTime: 0, gcTime: 0, refetchOnWindowFocus: false, refetchOnReconnect: false });
  return (
    <>
      <CabeceraPanel titulo={t("Textos del sitio")} texto={t("Portada, presentación del Consejo y datos de contacto.")}><EnlaceTraducciones ruta="sitio" id="1" /></CabeceraPanel>
      <EscribeEnEspanol />
      {error ? <Fallo error={error} reintentar={refetch} /> : !data || isFetching ? <Cargando /> : <Cuerpo inicial={{ ...SITIO_INICIAL, ...data }} />}
    </>
  );
}
