import type { Formacion, Modalidad, TipoFormacion } from "./api";
import { local, t } from "@/lib/idioma";

export const TIPOS: Record<TipoFormacion, { uno: string; varios: string }> = {
  curso: { uno: t("Curso"), varios: t("Cursos") },
  diplomado: { uno: t("Diplomado"), varios: t("Diplomados") },
  maestria: { uno: t("Maestría"), varios: t("Maestrías") },
};
export const MODALIDADES: Record<Modalidad, string> = { virtual: t("Virtual"), presencial: t("Presencial"), hibrida: t("Híbrida") };

const largo = new Intl.DateTimeFormat(local, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
export const fechaLarga = (f: string) => largo.format(new Date(`${f}T00:00:00Z`));

export function hoy() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export const yaPaso = (f: string | null) => f !== null && f < hoy();
/** Terminado: pasó el cierre o, si no se indicó, el inicio. */
export const terminado = (f: Pick<Formacion, "fecha_inicio" | "fecha_fin">) => yaPaso(f.fecha_fin ?? f.fecha_inicio);

export const sinTildes = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export const iniciales = (nombre: string) => nombre.replace(/^(Dra?|Lic|Mg|Ph)\.?\s+/i, "").split(/\s+/).slice(0, 2).map((p) => p[0]).join("");
