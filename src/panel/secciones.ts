// Describe las secciones del panel. Para agregar un campo: aquí, en base.sql y en recursos.js del servidor.
import { BookOpen, CalendarDays, FileText, Files, Images, MessageCircleQuestion, Newspaper, Users, type LucideIcon } from "lucide-react";
import type { Registro } from "@/lib/api";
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

const TEMAS_ASISTENTE = ["Qué es la rehabilitación", "Comenzar y seguridad", "Ejercicio", "Vida diaria", "Alimentación y hábitos", "Presión, colesterol y medicamentos", "Emociones"];

export const SECCIONES: Seccion[] = [
  {
    ruta: "formacion", titulo: "Formación", nuevo: "Nueva formación", singular: "formación", principal: "titulo", publica: "/formacion",
    descripcion: "Cursos, diplomados y maestrías que ofrece el Consejo.", Icono: BookOpen,
    grupos: Object.entries(TIPOS).map(([k, t]) => ({ texto: t.varios, es: (d) => d.tipo === k })),
    detalle: (d) => [TIPOS[d.tipo as keyof typeof TIPOS]?.uno, MODALIDADES[d.modalidad as keyof typeof MODALIDADES], d.fecha_inicio ? fechaLarga(String(d.fecha_inicio)) : "Fecha por confirmar"].filter(Boolean).join(" · "),
    campos: [
      { lado: true, nombre: "tipo", etiqueta: "Tipo", tipo: "opcion", inicial: "curso", opciones: Object.entries(TIPOS).map(([k, t]) => [k, t.uno]) },
      { lado: true, nombre: "modalidad", etiqueta: "Modalidad", tipo: "opcion", inicial: "virtual", opciones: Object.entries(MODALIDADES) },
      { nombre: "titulo", etiqueta: "Título", tipo: "texto", obligatorio: true, max: 250, ancho: true },
      { nombre: "resumen", etiqueta: "Resumen", tipo: "parrafo", max: 500, ancho: true, ayuda: "Una o dos frases. Aparece en la tarjeta y al inicio de la página." },
      { nombre: "fecha_inicio", etiqueta: "Fecha de inicio", tipo: "fecha", ayuda: "Déjala vacía si está por confirmar." },
      { nombre: "fecha_fin", etiqueta: "Fecha de cierre", tipo: "fecha", ayuda: "Pasada esta fecha se muestra como finalizado." },
      { nombre: "duracion", etiqueta: "Duración", tipo: "texto", max: 120, ayuda: "Por ejemplo: 40 horas, 6 meses." },
      { nombre: "inversion", etiqueta: "Inversión", tipo: "texto", max: 250, ayuda: "Precio, becas o descuentos." },
      { nombre: "docentes", etiqueta: "Docentes", tipo: "texto", max: 500, ancho: true },
      { nombre: "institucion", etiqueta: "Institución que certifica", tipo: "texto", max: 250, ancho: true },
      { nombre: "url_inscripcion", etiqueta: "Enlace de inscripción", tipo: "enlace", ancho: true, ayuda: "Formulario, Zoom o página de pago. Sin enlace, el botón invita a escribir por correo." },
      { lado: true, nombre: "id_imagen", etiqueta: "Imagen", tipo: "imagen" },
      { lado: true, nombre: "id_pdf", etiqueta: "Programa en PDF", tipo: "pdf" },
      { nombre: "contenido", etiqueta: "Descripción completa", tipo: "contenido", ancho: true },
    ],
  },
  {
    ruta: "publicaciones", titulo: "Noticias", nuevo: "Nueva noticia", singular: "publicación", principal: "titulo", publica: "/publicaciones",
    descripcion: "Novedades, editoriales y webinars.", Icono: Newspaper,
    grupos: [["noticia", "Noticias"], ["editorial", "Editoriales"], ["webinar", "Webinars"]].map(([k, texto]) => ({ texto, es: (d) => d.tipo === k })),
    detalle: (d) => [{ noticia: "Noticia", editorial: "Editorial", webinar: "Webinar" }[String(d.tipo)], d.autor, fechaLarga(String(d.fecha))].filter(Boolean).join(" · "),
    campos: [
      { lado: true, nombre: "tipo", etiqueta: "Tipo", tipo: "opcion", inicial: "noticia", ayuda: "También puedes publicar editoriales y webinars.", opciones: [["noticia", "Noticia"], ["editorial", "Editorial"], ["webinar", "Webinar"]] },
      { lado: true, nombre: "fecha", etiqueta: "Fecha de publicación", tipo: "fecha", obligatorio: true, inicial: hoy() },
      { nombre: "titulo", etiqueta: "Título", tipo: "texto", obligatorio: true, max: 250, ancho: true },
      { nombre: "autor", etiqueta: "Autor", tipo: "texto", max: 200, ancho: true },
      { nombre: "resumen", etiqueta: "Resumen", tipo: "parrafo", max: 500, ancho: true, ayuda: "Aparece en los listados." },
      { nombre: "fecha_evento", etiqueta: "Fecha del webinar", tipo: "fecha", si: (d) => d.tipo === "webinar" },
      { nombre: "url_inscripcion", etiqueta: "Enlace de inscripción", tipo: "enlace", si: (d) => d.tipo === "webinar", ayuda: "El botón se oculta cuando pasa la fecha." },
      { lado: true, nombre: "id_imagen", etiqueta: "Imagen de portada", tipo: "imagen", ancho: true },
      { nombre: "contenido", etiqueta: "Contenido", tipo: "contenido", ancho: true },
    ],
  },
  {
    ruta: "albumes", titulo: "Fotos", nuevo: "Nuevo álbum", singular: "álbum", principal: "titulo", publica: "/galeria",
    descripcion: "Álbumes de la galería.", Icono: Images, grupos: [],
    detalle: (d) => `${fechaLarga(String(d.fecha))} · ${(d.fotos as unknown[]).length} ${(d.fotos as unknown[]).length === 1 ? "foto" : "fotos"}`,
    campos: [
      { nombre: "titulo", etiqueta: "Título del álbum", tipo: "texto", obligatorio: true, max: 250, ancho: true },
      { lado: true, nombre: "fecha", etiqueta: "Fecha", tipo: "fecha", obligatorio: true, inicial: hoy() },
      { nombre: "descripcion", etiqueta: "Descripción", tipo: "parrafo", max: 1000, ancho: true },
      { nombre: "fotos", etiqueta: "Fotos", tipo: "fotos", inicial: [], ancho: true, ayuda: "Puedes elegir varias a la vez. La primera es la portada del álbum." },
    ],
  },
  {
    ruta: "paginas", titulo: "La SIAC", nuevo: "Nueva página", singular: "página", principal: "titulo", publica: "/siac",
    descripcion: "Historia, autoridades, consejos y demás páginas institucionales.", Icono: Files,
    grupos: [{ texto: "Menú", es: (d) => d.seccion === "menu" }, { texto: "Consejos científicos", es: (d) => d.seccion === "consejo" }],
    detalle: (d) => (d.autoridad as { titulo: string } | null)?.titulo || String(d.resumen || `/siac/${d.slug}`),
    campos: [
      { nombre: "titulo", etiqueta: "Título", tipo: "texto", obligatorio: true, max: 250, ancho: true },
      { nombre: "resumen", etiqueta: "Bajada", tipo: "parrafo", max: 500, ancho: true, ayuda: "Opcional. Aparece debajo del título." },
      { nombre: "bloques", etiqueta: "Contenido de la página", tipo: "bloques", inicial: [], ancho: true, ayuda: "La página se arma con bloques. Abre uno para editarlo." },
      { lado: true, nombre: "seccion", etiqueta: "Dónde aparece", tipo: "opcion", inicial: "menu", opciones: [["menu", "En el menú La SIAC"], ["consejo", "En Consejos científicos"]] },
      { lado: true, nombre: "id_imagen", etiqueta: "Logo del consejo", tipo: "imagen", si: (d) => d.seccion === "consejo" },
      { lado: true, nombre: "orden", etiqueta: "Orden", tipo: "numero", inicial: 200, ayuda: "Los números menores aparecen primero." },
    ],
  },
  {
    ruta: "articulos", titulo: "Artículos SIAC", nuevo: "Nuevo artículo", singular: "artículo", principal: "titulo", publica: "/siac/articulos",
    descripcion: "Editoriales, guías y webinars de la SIAC y de sus consejos.", Icono: FileText, grupos: [],
    detalle: (d) => [(d.temas as string[])[0], d.autor, fechaLarga(String(d.fecha))].filter(Boolean).join(" · "),
    campos: [
      { nombre: "titulo", etiqueta: "Título", tipo: "texto", obligatorio: true, max: 250, ancho: true },
      { nombre: "autor", etiqueta: "Autor", tipo: "texto", max: 200, ancho: true },
      { nombre: "resumen", etiqueta: "Resumen", tipo: "parrafo", max: 500, ancho: true },
      { nombre: "contenido", etiqueta: "Contenido", tipo: "contenido", ancho: true },
      { lado: true, nombre: "fecha", etiqueta: "Fecha de publicación", tipo: "fecha", obligatorio: true, inicial: hoy() },
      { lado: true, nombre: "temas", etiqueta: "Temas", tipo: "etiquetas", inicial: [], ayuda: "El tema de un consejo hace que el artículo aparezca en su página." },
      { lado: true, nombre: "id_imagen", etiqueta: "Imagen de portada", tipo: "imagen" },
    ],
  },
  {
    ruta: "eventos", titulo: "Calendario", nuevo: "Nuevo evento", singular: "evento", principal: "titulo", publica: "/siac/calendario",
    descripcion: "Congresos y encuentros del calendario científico.", Icono: CalendarDays,
    grupos: [{ texto: "Próximos", es: (d) => String(d.fecha_fin ?? d.fecha_inicio) >= hoy() }, { texto: "Realizados", es: (d) => String(d.fecha_fin ?? d.fecha_inicio) < hoy() }],
    detalle: (d) => [fechaLarga(String(d.fecha_inicio)), d.lugar].filter(Boolean).join(" · "),
    campos: [
      { nombre: "titulo", etiqueta: "Título", tipo: "texto", obligatorio: true, max: 250, ancho: true },
      { nombre: "fecha_inicio", etiqueta: "Fecha de inicio", tipo: "fecha", obligatorio: true },
      { nombre: "fecha_fin", etiqueta: "Fecha de cierre", tipo: "fecha", ayuda: "Solo si dura más de un día." },
      { nombre: "lugar", etiqueta: "Lugar", tipo: "texto", max: 250, ancho: true },
      { nombre: "url", etiqueta: "Enlace del evento", tipo: "texto", max: 500, ancho: true, ayuda: "Página de inscripción, con https://. Es opcional." },
      { nombre: "contenido", etiqueta: "Descripción", tipo: "contenido", ancho: true },
      { lado: true, nombre: "tipo", etiqueta: "Tipo", tipo: "texto", max: 80, ayuda: "Por ejemplo: Congresos, Webinars." },
      { lado: true, nombre: "id_imagen", etiqueta: "Imagen", tipo: "imagen" },
    ],
  },
  {
    ruta: "miembros", titulo: "Directorio", nuevo: "Nueva persona", singular: "persona", principal: "nombre",
    descripcion: "Directiva y miembros del Consejo.", Icono: Users,
    grupos: [{ texto: "Directiva", es: (d) => d.directiva === true }, { texto: "Miembros", es: (d) => d.directiva !== true }],
    detalle: (d) => `${d.cargo} · ${d.pais}`,
    campos: [
      { nombre: "nombre", etiqueta: "Nombre", tipo: "texto", obligatorio: true, max: 160, ancho: true, ayuda: "Con su título: Dra. Ana Pérez." },
      { nombre: "cargo", etiqueta: "Cargo", tipo: "texto", obligatorio: true, max: 120, inicial: "Miembro activo" },
      { nombre: "pais", etiqueta: "País", tipo: "texto", obligatorio: true, max: 80 },
      { lado: true, nombre: "directiva", etiqueta: "Forma parte de la directiva", tipo: "logico", inicial: false },
      { lado: true, nombre: "orden", etiqueta: "Orden", tipo: "numero", inicial: 0, ayuda: "Los números menores aparecen primero." },
      { lado: true, nombre: "id_imagen", etiqueta: "Fotografía", tipo: "imagen", ancho: true },
    ],
  },
  {
    ruta: "preguntas", titulo: "Preguntas frecuentes", nuevo: "Nueva pregunta", singular: "pregunta", principal: "pregunta",
    descripcion: "Lo que responde el asistente. Las preguntas sobre cursos, contacto, miembros y eventos se responden solas con lo publicado en el sitio.", Icono: MessageCircleQuestion,
    grupos: [{ texto: "Al abrir", es: (d) => d.destacada === true }, ...TEMAS_ASISTENTE.map((texto) => ({ texto, es: (d: Registro) => d.categoria === texto }))],
    detalle: (d) => [d.categoria, d.destacada && "Aparece al abrir"].filter(Boolean).join(" · "),
    campos: [
      { nombre: "pregunta", etiqueta: "Pregunta", tipo: "texto", obligatorio: true, max: 250, ancho: true },
      { nombre: "respuesta", etiqueta: "Respuesta", tipo: "parrafo", obligatorio: true, max: 3000, filas: 11, ancho: true, ayuda: "Deja una línea vacía entre párrafos. Para una lista, empieza cada línea con un guion y un espacio." },
      { nombre: "variantes", etiqueta: "Otras formas de preguntarlo", tipo: "lineas", inicial: [], filas: 6, ancho: true, ayuda: "Una por línea, hasta 30. Ayudan al asistente a reconocer la pregunta." },
      { nombre: "fuente", etiqueta: "Fuentes", tipo: "parrafo", max: 1500, filas: 4, ancho: true, ayuda: "Una por línea." },
      { lado: true, nombre: "categoria", etiqueta: "Tema", tipo: "texto", obligatorio: true, max: 80, sugerencias: TEMAS_ASISTENTE },
      { lado: true, nombre: "destacada", etiqueta: "Mostrar al abrir el asistente", tipo: "logico", inicial: false },
      { lado: true, nombre: "enlace", etiqueta: "Página relacionada", tipo: "texto", max: 500, ayuda: "Ruta de este sitio, por ejemplo /consejo. Es opcional." },
      { lado: true, nombre: "orden", etiqueta: "Orden", tipo: "numero", inicial: 100, ayuda: "Los números menores aparecen primero." },
    ],
  },
];

const PAR_ENLACE = [{ nombre: "texto", etiqueta: "Nombre" }, { nombre: "url", etiqueta: "Dirección", tipo: "url" as const }];
export const CAMPOS_SITIO: { titulo: string; campos: Campo[] }[] = [
  {
    titulo: "Portada",
    campos: [
      { nombre: "portada_titulo", etiqueta: "Título", tipo: "texto", obligatorio: true, max: 120, ancho: true },
      { nombre: "portada_texto", etiqueta: "Texto", tipo: "parrafo", obligatorio: true, max: 500, ancho: true },
      { nombre: "id_portada", etiqueta: "Foto", tipo: "imagen", ancho: true, ayuda: "Si no subes ninguna, se usa la foto original del sitio." },
    ],
  },
  {
    titulo: "El Consejo",
    campos: [
      { nombre: "consejo_intro", etiqueta: "Presentación", tipo: "parrafo", max: 600, ancho: true },
      { nombre: "mision", etiqueta: "Misión", tipo: "parrafo", obligatorio: true, max: 3000, filas: 7, ancho: true },
      { nombre: "vision", etiqueta: "Visión", tipo: "parrafo", obligatorio: true, max: 3000, filas: 7, ancho: true, ayuda: "Cada línea es un párrafo." },
      { nombre: "plan", etiqueta: "Plan de trabajo", tipo: "pares", ancho: true, columnas: [{ nombre: "titulo", etiqueta: "Título" }, { nombre: "texto", etiqueta: "Texto", tipo: "parrafo" }] },
      { nombre: "actividades", etiqueta: "Actividades del año", tipo: "parrafo", max: 3000, filas: 8, ancho: true, ayuda: "Una actividad por línea." },
      { nombre: "id_reglamento", etiqueta: "Reglamento interno", tipo: "pdf", ancho: true, ayuda: "Al subirlo aparece un botón en la página del Consejo." },
    ],
  },
  {
    titulo: "Contacto",
    campos: [
      { nombre: "correo", etiqueta: "Correo", tipo: "texto", obligatorio: true, max: 200, ayuda: "Recibe las consultas sobre formación." },
      { nombre: "telefono", etiqueta: "Teléfono", tipo: "texto", max: 60 },
      { nombre: "direccion", etiqueta: "Dirección", tipo: "parrafo", max: 400, ancho: true },
      { nombre: "redes", etiqueta: "Redes sociales", tipo: "pares", ancho: true, columnas: PAR_ENLACE },
      { nombre: "enlaces", etiqueta: "Enlaces de interés", tipo: "pares", ancho: true, ayuda: "Para una página de este sitio escribe solo su ruta, por ejemplo /siac/calendario.", columnas: [{ nombre: "texto", etiqueta: "Nombre" }, { nombre: "url", etiqueta: "Dirección" }] },
    ],
  },
];
