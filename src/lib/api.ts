import type { Sitio } from "@/config/consejo";
import { idioma, t, traducirMensaje } from "@/lib/idioma";

export const API = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/+$/, "");
const CLAVE_SESION = "sesion_consejo";

export type TipoFormacion = "curso" | "diplomado" | "maestria";
export type Modalidad = "virtual" | "presencial" | "hibrida";

export type Formacion = {
  id: number; slug: string; tipo: TipoFormacion; titulo: string; resumen: string; modalidad: Modalidad;
  fecha_inicio: string | null; fecha_fin: string | null; duracion: string; docentes: string; institucion: string; inversion: string;
  url_inscripcion: string | null; id_imagen: string | null; id_pdf: string | null; publicado?: boolean;
};
export type Publicacion = {
  id: number; slug: string; tipo: "noticia" | "editorial" | "webinar"; titulo: string; resumen: string; autor: string;
  fecha: string; fecha_evento: string | null; url_inscripcion: string | null; id_imagen: string | null; publicado?: boolean;
};
export type Miembro = { id: number; nombre: string; cargo: string; pais: string; directiva: boolean; orden: number; id_imagen: string | null };
export type Foto = { id_imagen: string; leyenda: string };
export type Album = { id: number; slug: string; titulo: string; descripcion: string; fecha: string; fotos: Foto[]; publicado?: boolean };
export type TipoBloque = "texto" | "linea" | "personas" | "logos" | "tarjetas" | "videos" | "consejos" | "articulos";
export type Elemento = { titulo: string; detalle: string; texto: string; pais: string; imagen: string | null; url: string | null };
export type Bloque = { tipo: TipoBloque; titulo: string; contenido: string; items: Elemento[]; /** Solo en «articulos». */ tema?: string };
export type Pagina = { id: number; slug: string; titulo: string; resumen: string; orden: number; seccion: "menu" | "consejo"; id_imagen: string | null; /** Primera autoridad de un consejo; solo en listados. */ autoridad?: Elemento | null; publicado?: boolean };
export type Articulo = { id: number; slug: string; titulo: string; resumen: string; autor: string; fecha: string; temas: string[]; /** Los mismos temas en el idioma del sitio. */ temas_texto?: string[]; id_imagen: string | null; publicado?: boolean };
export type Evento = { id: number; slug: string; titulo: string; tipo: string; fecha_inicio: string; fecha_fin: string | null; lugar: string; url: string | null; id_imagen: string | null; publicado?: boolean };
export type PreguntaBreve = { id: string; pregunta: string };
export type MenuAsistente = { con_ia: boolean; destacadas: PreguntaBreve[]; temas: { nombre: string; preguntas: PreguntaBreve[] }[] };
export type RespuestaAsistente = { tipo: "respuesta" | "sugerencias" | "sin_respuesta" | "urgencia"; respuesta: string; fuentes: string[]; enlace: string | null; sugerencias: PreguntaBreve[] };
export type Traduccion = { estado: "completa" | "parcial" | "pendiente"; automatica: boolean };
/** En inglés y portugués, cada ficha dice cuánto de ella está traducido. */
export type Ficha<T> = T & { traduccion?: Traduccion };
export type ConContenido<T> = Ficha<T> & { contenido: string };

export class ErrorApi extends Error {
  constructor(mensaje: string, readonly estado: number) { super(mensaje); }
}

async function pedir<T>(ruta: string, opciones: RequestInit = {}): Promise<T> {
  let r: Response;
  try { r = await fetch(API + ruta, opciones); }
  catch { throw new ErrorApi(t("No hay conexión con el servidor. Revisa tu internet e inténtalo de nuevo."), 0); }
  if (r.status === 204) return undefined as T;
  const datos = await r.json().catch(() => null);
  if (!r.ok) throw new ErrorApi(datos?.message ? traducirMensaje(datos.message) : t("No se pudo completar la solicitud."), r.status);
  return datos as T;
}

/** El servidor entrega el contenido en el idioma del sitio. */
const conIdioma = (ruta: string) => (idioma === "es" ? ruta : `${ruta}?idioma=${idioma}`);
const leer = <T>(ruta: string) => pedir<T>(conIdioma(ruta));

export const publica = {
  formacion: () => leer<Formacion[]>("/formacion"),
  formacionDetalle: (slug: string) => leer<ConContenido<Formacion>>(`/formacion/${encodeURIComponent(slug)}`),
  publicaciones: () => leer<Publicacion[]>("/publicaciones"),
  publicacionDetalle: (slug: string) => leer<ConContenido<Publicacion>>(`/publicaciones/${encodeURIComponent(slug)}`),
  albumes: () => leer<Album[]>("/albumes"),
  albumDetalle: (slug: string) => leer<Ficha<Album>>(`/albumes/${encodeURIComponent(slug)}`),
  paginas: () => leer<Pagina[]>("/paginas"),
  paginaDetalle: (slug: string) => leer<Ficha<Pagina & { bloques: Bloque[] }>>(`/paginas/${encodeURIComponent(slug)}`),
  articulos: () => leer<Articulo[]>("/articulos"),
  articuloDetalle: (slug: string) => leer<ConContenido<Articulo>>(`/articulos/${encodeURIComponent(slug)}`),
  eventos: () => leer<Evento[]>("/eventos"),
  eventoDetalle: (slug: string) => leer<ConContenido<Evento>>(`/eventos/${encodeURIComponent(slug)}`),
  sitio: () => leer<Partial<Sitio>>("/sitio"),
  miembros: () => leer<Miembro[]>("/miembros"),
  asistente: () => leer<MenuAsistente>("/asistente"),
  asistenteElegir: (id: string) => leer<RespuestaAsistente>(`/asistente/${encodeURIComponent(id)}`),
  asistentePreguntar: (pregunta: string, historial: { autor: "persona" | "asistente"; texto: string }[]) =>
    pedir<RespuestaAsistente>(conIdioma("/asistente"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pregunta, historial }) }),
};

export const urlArchivo = (id: string) => `${API}/archivos/${id}`;
/** Las imágenes del contenido se guardan con ruta relativa: aquí se dirigen a la API, y al guardar se revierte. */
export const contenidoParaVer = (html: string) => html.replace(/(src|href)="\/api\/archivos\//g, `$1="${API}/archivos/`);
export const contenidoParaGuardar = (html: string) => html.replaceAll(`="${API}/archivos/`, '="/api/archivos/');

export const sesion = {
  activa: () => localStorage.getItem(CLAVE_SESION) !== null,
  cerrar: () => localStorage.removeItem(CLAVE_SESION),
  async iniciar(usuario: string, contrasena: string) {
    const r = await pedir<{ token: string }>("/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ usuario, contrasena }) });
    localStorage.setItem(CLAVE_SESION, r.token);
  },
};

async function pedirAdmin<T>(ruta: string, metodo = "GET", cuerpo?: unknown): Promise<T> {
  const form = cuerpo instanceof FormData;
  return pedir<T>(`/admin${ruta}`, {
    method: metodo,
    headers: { Authorization: `Bearer ${localStorage.getItem(CLAVE_SESION) ?? ""}`, ...(cuerpo !== undefined && !form && { "Content-Type": "application/json" }) },
    body: form ? cuerpo : cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
  }).catch((e) => {
    // Al guardar no se cierra el formulario, para no perder lo escrito.
    if (metodo !== "GET" && e instanceof ErrorApi && e.estado === 401) throw new ErrorApi(t("Tu sesión terminó. Abre el panel en otra pestaña, ingresa y vuelve a guardar aquí: no perderás lo escrito."), 401);
    throw e;
  });
}

export type Cuenta = { id: number; usuario: string; propia: boolean; ultimo_acceso: string | null };
export type Consulta = { id: number; pregunta: string; respuesta: string; resultado: "respondida" | "sugerencias" | "sin_respuesta" | "urgencia"; con_ia: boolean; creado: string };
export type Documento = { id: number; titulo: string; cita: string; idioma: "es" | "en"; pasajes: number };
export type FichaTraducible = { ruta: string; nombre: string; id: number; total: number; en: number; pt: number };
export type Fragmento = { original: string; rico: boolean } & Record<"en" | "pt", { texto: string; automatica: boolean } | null>;
export type Registro = { id: number } & Record<string, unknown>;
export const admin = {
  sesion: () => pedirAdmin<{ usuario: string }>("/sesion"),
  listar: (r: string) => pedirAdmin<Registro[]>(`/${r}`),
  obtener: (r: string, id: string) => pedirAdmin<Registro>(`/${r}/${id}`),
  guardar: (r: string, id: string | null, datos: unknown) => pedirAdmin<{ id: number }>(id ? `/${r}/${id}` : `/${r}`, id ? "PUT" : "POST", datos),
  eliminar: (r: string, id: number) => pedirAdmin<void>(`/${r}/${id}`, "DELETE"),
  /** Siempre en español: es el texto que se edita. */
  sitio: () => pedir<Partial<Sitio>>("/sitio"),
  guardarSitio: (datos: unknown) => pedirAdmin<Sitio>("/sitio", "PUT", datos),
  consultas: () => pedirAdmin<{ con_ia: boolean; consultas: Consulta[] }>("/consultas"),
  biblioteca: () => pedirAdmin<Documento[]>("/biblioteca"),
  agregarDocumento(archivo: File, titulo: string, cita: string) {
    const form = new FormData();
    form.append("titulo", titulo);
    form.append("cita", cita);
    form.append("archivo", archivo);
    return pedirAdmin<{ id: number }>("/biblioteca", "POST", form);
  },
  traducciones: () => pedirAdmin<{ con_ia: boolean; fichas: FichaTraducible[] }>("/traducciones"),
  traduccion: (ruta: string, id: string) => pedirAdmin<{ nombre: string; con_ia: boolean; fragmentos: Fragmento[] }>(`/traducciones/${ruta}/${id}`),
  guardarTraduccion: (ruta: string, id: string, idioma: "en" | "pt", textos: { original: string; texto: string }[]) => pedirAdmin<void>(`/traducciones/${ruta}/${id}`, "PUT", { idioma, textos }),
  traducirConIa: (ruta: string, id: string) => pedirAdmin<{ faltan: number }>(`/traducciones/${ruta}/${id}`, "POST"),
  cuentas: () => pedirAdmin<Cuenta[]>("/cuentas"),
  crearCuenta: (usuario: string, contrasena: string) => pedirAdmin<{ id: number }>("/cuentas", "POST", { usuario, contrasena }),
  eliminarCuenta: (id: number) => pedirAdmin<void>(`/cuentas/${id}`, "DELETE"),
  async cambiarContrasena(id: number, nueva: string, actual?: string) {
    const r = await pedirAdmin<{ token?: string }>(`/cuentas/${id}/contrasena`, "PUT", { nueva, actual });
    if (r.token) localStorage.setItem(CLAVE_SESION, r.token);
  },
  subir(archivo: File) {
    const form = new FormData();
    form.append("archivo", archivo);
    return pedirAdmin<{ id: string; nombre: string }>("/archivos", "POST", form);
  },
};
