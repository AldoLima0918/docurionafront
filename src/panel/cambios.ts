import { useEffect } from "react";
import { t } from "@/lib/idioma";

let pendientes = false;

/** Avisa antes de perder lo escrito, al cerrar la pestaña o al cambiar de sección. */
export function useCambiosPendientes(hay: boolean) {
  useEffect(() => {
    if (!hay) return;
    pendientes = true;
    const avisar = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", avisar);
    return () => { pendientes = false; window.removeEventListener("beforeunload", avisar); };
  }, [hay]);
}
export const puedeSalir = () => !pendientes || window.confirm(t("Hay cambios sin guardar. ¿Salir de todos modos?"));
