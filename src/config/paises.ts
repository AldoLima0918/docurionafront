import { sinTildes } from "@/lib/formato";
import { idioma, local } from "@/lib/idioma";

const CODIGOS: Record<string, string> = {
  argentina: "ar", bolivia: "bo", brasil: "br", canada: "ca", chile: "cl", colombia: "co", "costa rica": "cr", cuba: "cu",
  "republica dominicana": "do", "rep. dominicana": "do", "r. dominicana": "do", ecuador: "ec", espana: "es", "el salvador": "sv",
  "estados unidos": "us", eua: "us", eeuu: "us", usa: "us", guatemala: "gt", haiti: "ht", honduras: "hn", jamaica: "jm", mexico: "mx", nicaragua: "ni",
  panama: "pa", paraguay: "py", peru: "pe", portugal: "pt", "puerto rico": "pr", "trinidad y tobago": "tt", uruguay: "uy", venezuela: "ve",
};
/** Código de dos letras, o null si el país no está en la lista. */
export const codigoPais = (pais: string): string | null => CODIGOS[sinTildes(pais.trim())] ?? null;
const nombres = idioma === "es" ? null : new Intl.DisplayNames(local, { type: "region" });
/** El país en el idioma del sitio. En español, o si no está en la lista, tal como lo escribió el Consejo. */
export function nombrePais(pais: string) {
  const codigo = codigoPais(pais);
  return (nombres && codigo && nombres.of(codigo.toUpperCase())) || pais;
}
/** Ruta de la bandera, o null si el país no está en la lista. */
export function bandera(pais: string) {
  const codigo = codigoPais(pais);
  return codigo ? `/banderas/${codigo}.webp` : null;
}
