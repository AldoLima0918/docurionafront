// Idioma del sitio y del panel. Lo fija la dirección: /en y /pt; sin prefijo, español.
// Cambiar de idioma recarga la página, así que `t` puede usarse también en constantes.
export const IDIOMAS = [
  { codigo: "es", nombre: "Español" },
  { codigo: "en", nombre: "English" },
  { codigo: "pt", nombre: "Português" },
] as const;
export type Idioma = (typeof IDIOMAS)[number]["codigo"];

const GUARDADO = "idioma_consejo";
const PREFIJO = /^\/(en|pt)(?=\/|$)/;
export const idioma = (PREFIJO.exec(location.pathname)?.[1] ?? "es") as Idioma;
/** Se antepone a las rutas del sitio que no pasan por el enrutador. */
export const prefijo = idioma === "es" ? "" : `/${idioma}`;

/** Para fechas, países y orden alfabético. */
export const local = { es: "es", en: "en", pt: "pt-BR" }[idioma];

const textos: Record<string, string> = {};
export const agregarTextos = (mas: Record<string, string>) => void Object.assign(textos, mas);

/** El panel tiene su propio diccionario: no se descarga en las visitas públicas. */
export async function cargarTextosPanel() {
  if (idioma === "en") agregarTextos((await import("@/idiomas/panel-en")).default);
  if (idioma === "pt") agregarTextos((await import("@/idiomas/panel-pt")).default);
}

/** Traduce un texto escrito en español. `{0}`, `{1}`… se reemplazan por los valores. */
export const t = (texto: string, ...valores: unknown[]) =>
  (textos[texto] ?? texto).replace(/\{(\d)\}/g, (hueco, n) => (Number(n) < valores.length ? String(valores[Number(n)] ?? "") : hueco));

const PATRONES = /«[^»]*»|\d+/g;
/** Mensajes del servidor: llegan en español y pueden traer un nombre entre comillas o una cifra. */
export function traducirMensaje(mensaje: string) {
  if (idioma === "es" || textos[mensaje]) return t(mensaje);
  const valores: string[] = [];
  const clave = mensaje.replace(PATRONES, (v) => `{${valores.push(v[0] === "«" ? `“${t(v.slice(1, -1))}”` : v) - 1}}`);
  return textos[clave] ? t(clave, ...valores) : mensaje;
}

const guardado = () => { try { return localStorage.getItem(GUARDADO); } catch { return null; } };
/** La misma página en otro idioma. */
export const rutaEn = (codigo: Idioma, ruta = location.pathname) => `${codigo === "es" ? "" : `/${codigo}`}${ruta.replace(PREFIJO, "") || "/"}`;
export function cambiarIdioma(codigo: Idioma) {
  try { localStorage.setItem(GUARDADO, codigo); } catch { /* sin almacenamiento, el idioma queda en la dirección */ }
  location.assign(rutaEn(codigo) + location.search + location.hash);
}
/** Quien ya eligió un idioma lo conserva al volver. Devuelve true si está cambiando de dirección. */
export function recuperarIdioma() {
  const elegido = guardado();
  if (idioma !== "es" || (elegido !== "en" && elegido !== "pt")) return false;
  location.replace(rutaEn(elegido) + location.search + location.hash);
  return true;
}
