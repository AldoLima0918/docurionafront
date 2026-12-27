import { t } from "@/lib/idioma";
// Describe las secciones del panel. Para agregar un campo: aquí, en base.sql y en recursos.js del servidor.
import { BookOpen, CalendarDays, FileText, Files, Images, MessageCircleQuestion, Newspaper, Users, type LucideIcon } from "lucide-react";
import type { Registro } from "@/lib/api";
import { nombrePais } from "@/config/paises";
import { fechaLarga, hoy, MODALIDADES, TIPOS } from "@/lib/formato";

export type Campo = {
  nombre: string;
  etiqueta: string;
  tipo: "texto" | "parrafo" | "contenido" | "opcion" | "fecha" | "enlace" | "numero" | "logico" | "imagen" | "pdf" | "fotos" | "pares" | "bloques" | "etiquetas" | "lineas";
  ayuda?: string;
  obligatorio?: boolean;
  max?: number;
  opciones?: [string, string][];
  /** Para «pares»: campos de cada fila. */
  columnas?: { nombre: string; etiqueta: string; tipo?: "url" | "parrafo" }[];
  filas?: number;
  /** Valores que se ofrecen al escribir. */
  sugerencias?: string[];
  inicial?: unknown;
  ancho?: boolean;
  /** Va en la columna lateral del formulario. */
  lado?: boolean;
  /** Muestra el campo solo si se cumple. */
  si?: (d: Record<string, unknown>) => boolean;
};
export type Seccion = {
  ruta: string; titulo: string; nuevo: string; singular: string; principal: string;
  descripcion: string;
  Icono: LucideIcon;
  /** Filtros de la lista, además de «Todos» y «Borradores». */
  grupos: { texto: string; es: (d: Registro) => boolean }[];
  detalle: (d: Record<string, unknown>) => string;
  /** Ruta pública; sin ella, la sección no maneja borradores. */
  publica?: string;
  campos: Campo[];
};

/** Se guardan en español: solo se traduce lo que se muestra. */
const TEMAS_ASISTENTE = ["Qué es la rehabilitación", "Comenzar y seguridad", "Ejercicio", "Vida diaria", "Alimentación y hábitos", "Presión, colesterol y medicamentos", "Emociones"];

export const SECCIONES: Seccion[] = [
  {
    ruta: "formacion", titulo: t("Formación"), nuevo: t("Nueva formación"), singular: t("formación"), principal: "titulo", publica: "/formacion",
    descripcion: t("Cursos, diplomados y maestrías que ofrece el Consejo."), Icono: BookOpen,
    grupos: Object.entries(TIPOS).map(([k, x]) => ({ texto: x.varios, es: (d) => d.tipo === k })),
    detalle: (d) => [TIPOS[d.tipo as keyof typeof TIPOS]?.uno, MODALIDADES[d.modalidad as keyof typeof MODALIDADES], d.fecha_inicio ? fechaLarga(String(d.fecha_inicio)) : t("Fecha por confirmar")].filter(Boolean).join(" · "),
    campos: [
      { lado: true, nombre: "tipo", etiqueta: t("Tipo"), tipo: "opcion", inicial: "curso", opciones: Object.entries(TIPOS).map(([k, x]) => [k, x.uno]) },
      { lado: true, nombre: "modalidad", etiqueta: t("Modalidad"), tipo: "opcion", inicial: "virtual", opciones: Object.entries(MODALIDADES) },
      { nombre: "titulo", etiqueta: t("Título"), tipo: "texto", obligatorio: true, max: 250, ancho: true },
      { nombre: "resumen", etiqueta: t("Resumen"), tipo: "parrafo", max: 500, ancho: true, ayuda: t("Una o dos frases. Aparece en la tarjeta y al inicio de la página.") },
      { nombre: "fecha_inicio", etiqueta: t("Fecha de inicio"), tipo: "fecha", ayuda: t("Déjala vacía si está por confirmar.") },
      { nombre: "fecha_fin", etiqueta: t("Fecha de cierre"), tipo: "fecha", ayuda: t("Pasada esta fecha se muestra como finalizado.") },
      { nombre: "duracion", etiqueta: t("Duración"), tipo: "texto", max: 120, ayuda: t("Por ejemplo: 40 horas, 6 meses.") },
      { nombre: "inversion", etiqueta: t("Inversión"), tipo: "texto", max: 250, ayuda: t("Precio, becas o descuentos.") },
      { nombre: "docentes", etiqueta: t("Docentes"), tipo: "texto", max: 500, ancho: true },
      { nombre: "institucion", etiqueta: t("Institución que certifica"), tipo: "texto", max: 250, ancho: true },
      { nombre: "url_inscripcion", etiqueta: t("Enlace de inscripción"), tipo: "enlace", ancho: true, ayuda: t("Formulario, Zoom o página de pago. Sin enlace, el botón invita a escribir por correo.") },
      { lado: true, nombre: "id_imagen", etiqueta: t("Imagen"), tipo: "imagen" },
      { lado: true, nombre: "id_pdf", etiqueta: t("Programa en PDF"), tipo: "pdf" },
      { nombre: "contenido", etiqueta: t("Descripción completa"), tipo: "contenido", ancho: true },
    ],
  },
  {
    ruta: "publicaciones", titulo: t("Noticias"), nuevo: t("Nueva noticia"), singular: t("publicación"), principal: "titulo", publica: "/publicaciones",
    descripcion: t("Novedades, editoriales y webinars."), Icono: Newspaper,
    grupos: [["noticia", t("Noticias")], ["editorial", t("Editoriales")], ["webinar", t("Webinars")]].map(([k, texto]) => ({ texto, es: (d) => d.tipo === k })),
    detalle: (d) => [{ noticia: t("Noticia"), editorial: t("Editorial"), webinar: t("Webinar") }[String(d.tipo)], d.autor, fechaLarga(String(d.fecha))].filter(Boolean).join(" · "),
    campos: [
      { lado: true, nombre: "tipo", etiqueta: t("Tipo"), tipo: "opcion", inicial: "noticia", ayuda: t("También puedes publicar editoriales y webinars."), opciones: [["noticia", t("Noticia")], ["editorial", t("Editorial")], ["webinar", t("Webinar")]] },
      { lado: true, nombre: "fecha", etiqueta: t("Fecha de publicación"), tipo: "fecha", obligatorio: true, inicial: hoy() },
      { nombre: "titulo", etiqueta: t("Título"), tipo: "texto", obligatorio: true, max: 250, ancho: true },
      { nombre: "autor", etiqueta: t("Autor"), tipo: "texto", max: 200, ancho: true },
      { nombre: "resumen", etiqueta: t("Resumen"), tipo: "parrafo", max: 500, ancho: true, ayuda: t("Aparece en los listados.") },
      { nombre: "fecha_evento", etiqueta: t("Fecha del webinar"), tipo: "fecha", si: (d) => d.tipo === "webinar" },
      { nombre: "url_inscripcion", etiqueta: t("Enlace de inscripción"), tipo: "enlace", si: (d) => d.tipo === "webinar", ayuda: t("El botón se oculta cuando pasa la fecha.") },
      { lado: true, nombre: "id_imagen", etiqueta: t("Imagen de portada"), tipo: "imagen", ancho: true },
      { nombre: "contenido", etiqueta: t("Contenido"), tipo: "contenido", ancho: true },
    ],
  },
  {
    ruta: "albumes", titulo: t("Fotos"), nuevo: t("Nuevo álbum"), singular: t("álbum"), principal: "titulo", publica: "/galeria",
    descripcion: t("Álbumes de la galería."), Icono: Images, grupos: [],
    detalle: (d) => `${fechaLarga(String(d.fecha))} · ${t((d.fotos as unknown[]).length === 1 ? "{0} foto" : "{0} fotos", (d.fotos as unknown[]).length)}`,
    campos: [
      { nombre: "titulo", etiqueta: t("Título del álbum"), tipo: "texto", obligatorio: true, max: 250, ancho: true },
      { lado: true, nombre: "fecha", etiqueta: t("Fecha"), tipo: "fecha", obligatorio: true, inicial: hoy() },
      { nombre: "descripcion", etiqueta: t("Descripción"), tipo: "parrafo", max: 1000, ancho: true },
      { nombre: "fotos", etiqueta: t("Fotos"), tipo: "fotos", inicial: [], ancho: true, ayuda: t("Puedes elegir varias a la vez. La primera es la portada del álbum.") },
    ],
  },
  {
    ruta: "paginas", titulo: t("La SIAC"), nuevo: t("Nueva página"), singular: t("página"), principal: "titulo", publica: "/siac",
    descripcion: t("Historia, autoridades, consejos y demás páginas institucionales."), Icono: Files,
    grupos: [{ texto: t("Menú"), es: (d) => d.seccion === "menu" }, { texto: t("Consejos científicos"), es: (d) => d.seccion === "consejo" }],
    detalle: (d) => (d.autoridad as { titulo: string } | null)?.titulo || String(d.resumen || `/siac/${d.slug}`),
    campos: [
      { nombre: "titulo", etiqueta: t("Título"), tipo: "texto", obligatorio: true, max: 250, ancho: true },
      { nombre: "resumen", etiqueta: t("Bajada"), tipo: "parrafo", max: 500, ancho: true, ayuda: t("Opcional. Aparece debajo del título.") },
      { nombre: "bloques", etiqueta: t("Contenido de la página"), tipo: "bloques", inicial: [], ancho: true, ayuda: t("La página se arma con bloques. Abre uno para editarlo.") },
      { lado: true, nombre: "seccion", etiqueta: t("Dónde aparece"), tipo: "opcion", inicial: "menu", opciones: [["menu", t("En el menú La SIAC")], ["consejo", t("En Consejos científicos")]] },
      { lado: true, nombre: "id_imagen", etiqueta: t("Logo del consejo"), tipo: "imagen", si: (d) => d.seccion === "consejo" },
      { lado: true, nombre: "orden", etiqueta: t("Orden"), tipo: "numero", inicial: 200, ayuda: t("Los números menores aparecen primero.") },
    ],
  },
  {
    ruta: "articulos", titulo: t("Artículos SIAC"), nuevo: t("Nuevo artículo"), singular: t("artículo"), principal: "titulo", publica: "/siac/articulos",
    descripcion: t("Editoriales, guías y webinars de la SIAC y de sus consejos."), Icono: FileText, grupos: [],
    detalle: (d) => [(d.temas as string[])[0], d.autor, fechaLarga(String(d.fecha))].filter(Boolean).join(" · "),
    campos: [
      { nombre: "titulo", etiqueta: t("Título"), tipo: "texto", obligatorio: true, max: 250, ancho: true },
      { nombre: "autor", etiqueta: t("Autor"), tipo: "texto", max: 200, ancho: true },
      { nombre: "resumen", etiqueta: t("Resumen"), tipo: "parrafo", max: 500, ancho: true },
      { nombre: "contenido", etiqueta: t("Contenido"), tipo: "contenido", ancho: true },
      { lado: true, nombre: "fecha", etiqueta: t("Fecha de publicación"), tipo: "fecha", obligatorio: true, inicial: hoy() },
      { lado: true, nombre: "temas", etiqueta: t("Temas"), tipo: "etiquetas", inicial: [], ayuda: t("El tema de un consejo hace que el artículo aparezca en su página.") },
      { lado: true, nombre: "id_imagen", etiqueta: t("Imagen de portada"), tipo: "imagen" },
    ],
  },
  {
    ruta: "eventos", titulo: t("Calendario"), nuevo: t("Nuevo evento"), singular: t("evento"), principal: "titulo", publica: "/siac/calendario",
    descripcion: t("Congresos y encuentros del calendario científico."), Icono: CalendarDays,
    grupos: [{ texto: t("Próximos"), es: (d) => String(d.fecha_fin ?? d.fecha_inicio) >= hoy() }, { texto: t("Realizados"), es: (d) => String(d.fecha_fin ?? d.fecha_inicio) < hoy() }],
    detalle: (d) => [fechaLarga(String(d.fecha_inicio)), d.lugar].filter(Boolean).join(" · "),
    campos: [
      { nombre: "titulo", etiqueta: t("Título"), tipo: "texto", obligatorio: true, max: 250, ancho: true },
      { nombre: "fecha_inicio", etiqueta: t("Fecha de inicio"), tipo: "fecha", obligatorio: true },
      { nombre: "fecha_fin", etiqueta: t("Fecha de cierre"), tipo: "fecha", ayuda: t("Solo si dura más de un día.") },
      { nombre: "lugar", etiqueta: t("Lugar"), tipo: "texto", max: 250, ancho: true },
      { nombre: "url", etiqueta: t("Enlace del evento"), tipo: "texto", max: 500, ancho: true, ayuda: t("Página de inscripción, con https://. Es opcional.") },
      { nombre: "contenido", etiqueta: t("Descripción"), tipo: "contenido", ancho: true },
      { lado: true, nombre: "tipo", etiqueta: t("Tipo"), tipo: "texto", max: 80, ayuda: t("Por ejemplo: Congresos, Webinars.") },
      { lado: true, nombre: "id_imagen", etiqueta: t("Imagen"), tipo: "imagen" },
    ],
  },
  {
    ruta: "miembros", titulo: t("Directorio"), nuevo: t("Nueva persona"), singular: t("persona"), principal: "nombre",
    descripcion: t("Directiva y miembros del Consejo."), Icono: Users,
    grupos: [{ texto: t("Directiva"), es: (d) => d.directiva === true }, { texto: t("Miembros"), es: (d) => d.directiva !== true }],
    detalle: (d) => `${t(String(d.cargo))} · ${nombrePais(String(d.pais))}`,
    campos: [
      { nombre: "nombre", etiqueta: t("Nombre"), tipo: "texto", obligatorio: true, max: 160, ancho: true, ayuda: t("Con su título: Dra. Ana Pérez.") },
      { nombre: "cargo", etiqueta: t("Cargo"), tipo: "texto", obligatorio: true, max: 120, inicial: "Miembro activo" },
      { nombre: "pais", etiqueta: t("País"), tipo: "texto", obligatorio: true, max: 80 },
      { lado: true, nombre: "directiva", etiqueta: t("Forma parte de la directiva"), tipo: "logico", inicial: false },
      { lado: true, nombre: "orden", etiqueta: t("Orden"), tipo: "numero", inicial: 0, ayuda: t("Los números menores aparecen primero.") },
      { lado: true, nombre: "id_imagen", etiqueta: t("Fotografía"), tipo: "imagen", ancho: true },
    ],
  },
  {
    ruta: "preguntas", titulo: t("Preguntas frecuentes"), nuevo: t("Nueva pregunta"), singular: t("pregunta"), principal: "pregunta",
    descripcion: t("Lo que responde el asistente. Las preguntas sobre cursos, contacto, miembros y eventos se responden solas con lo publicado en el sitio."), Icono: MessageCircleQuestion,
    grupos: [{ texto: t("Al abrir"), es: (d) => d.destacada === true }, ...TEMAS_ASISTENTE.map((x) => ({ texto: t(x), es: (d: Registro) => d.categoria === x }))],
    detalle: (d) => [t(String(d.categoria)), d.destacada && t("Aparece al abrir")].filter(Boolean).join(" · "),
    campos: [
      { nombre: "pregunta", etiqueta: t("Pregunta"), tipo: "texto", obligatorio: true, max: 250, ancho: true },
      { nombre: "respuesta", etiqueta: t("Respuesta"), tipo: "parrafo", obligatorio: true, max: 3000, filas: 11, ancho: true, ayuda: t("Deja una línea vacía entre párrafos. Para una lista, empieza cada línea con un guion y un espacio.") },
      { nombre: "variantes", etiqueta: t("Otras formas de preguntarlo"), tipo: "lineas", inicial: [], filas: 6, ancho: true, ayuda: t("Una por línea, hasta 30. Ayudan al asistente a reconocer la pregunta.") },
      { nombre: "fuente", etiqueta: t("Fuentes"), tipo: "parrafo", max: 1500, filas: 4, ancho: true, ayuda: t("Una por línea.") },
      { lado: true, nombre: "categoria", etiqueta: t("Tema"), tipo: "texto", obligatorio: true, max: 80, sugerencias: TEMAS_ASISTENTE },
      { lado: true, nombre: "destacada", etiqueta: t("Mostrar al abrir el asistente"), tipo: "logico", inicial: false },
      { lado: true, nombre: "enlace", etiqueta: t("Página relacionada"), tipo: "texto", max: 500, ayuda: t("Ruta de este sitio, por ejemplo /consejo. Es opcional.") },
      { lado: true, nombre: "orden", etiqueta: t("Orden"), tipo: "numero", inicial: 100, ayuda: t("Los números menores aparecen primero.") },
    ],
  },
];

const PAR_ENLACE = [{ nombre: "texto", etiqueta: t("Nombre") }, { nombre: "url", etiqueta: t("Dirección"), tipo: "url" as const }];
export const CAMPOS_SITIO: { titulo: string; campos: Campo[] }[] = [
  {
    titulo: t("Portada"),
    campos: [
      { nombre: "portada_titulo", etiqueta: t("Título"), tipo: "texto", obligatorio: true, max: 120, ancho: true },
      { nombre: "portada_texto", etiqueta: t("Texto"), tipo: "parrafo", obligatorio: true, max: 500, ancho: true },
      { nombre: "id_portada", etiqueta: t("Foto"), tipo: "imagen", ancho: true, ayuda: t("Si no subes ninguna, se usa la foto original del sitio.") },
    ],
  },
  {
    titulo: t("El Consejo"),
    campos: [
      { nombre: "consejo_intro", etiqueta: t("Presentación"), tipo: "parrafo", max: 600, ancho: true },
      { nombre: "mision", etiqueta: t("Misión"), tipo: "parrafo", obligatorio: true, max: 3000, filas: 7, ancho: true },
      { nombre: "vision", etiqueta: t("Visión"), tipo: "parrafo", obligatorio: true, max: 3000, filas: 7, ancho: true, ayuda: t("Cada línea es un párrafo.") },
      { nombre: "plan", etiqueta: t("Plan de trabajo"), tipo: "pares", ancho: true, columnas: [{ nombre: "titulo", etiqueta: t("Título") }, { nombre: "texto", etiqueta: t("Texto"), tipo: "parrafo" }] },
      { nombre: "actividades", etiqueta: t("Actividades del año"), tipo: "parrafo", max: 3000, filas: 8, ancho: true, ayuda: t("Una actividad por línea.") },
      { nombre: "id_reglamento", etiqueta: t("Reglamento interno"), tipo: "pdf", ancho: true, ayuda: t("Al subirlo aparece un botón en la página del Consejo.") },
    ],
  },
  {
    titulo: t("Contacto"),
    campos: [
      { nombre: "correo", etiqueta: t("Correo"), tipo: "texto", obligatorio: true, max: 200, ayuda: t("Recibe las consultas sobre formación.") },
      { nombre: "telefono", etiqueta: t("Teléfono"), tipo: "texto", max: 60 },
      { nombre: "direccion", etiqueta: t("Dirección"), tipo: "parrafo", max: 400, ancho: true },
      { nombre: "redes", etiqueta: t("Redes sociales"), tipo: "pares", ancho: true, columnas: PAR_ENLACE },
      { nombre: "enlaces", etiqueta: t("Enlaces de interés"), tipo: "pares", ancho: true, ayuda: t("Para una página de este sitio escribe solo su ruta, por ejemplo /siac/calendario."), columnas: [{ nombre: "texto", etiqueta: t("Nombre") }, { nombre: "url", etiqueta: t("Dirección") }] },
    ],
  },
];
