// Textos originales, tomados de siacardio.com/consejo-rehabilitacion-cardiaca.
// Son el punto de partida: lo que el Consejo guarda en «Textos del sitio» del panel los reemplaza.
export const NOMBRE = "Consejo de Rehabilitación Cardíaca";

export type Par = { texto: string; url: string };
export type Sitio = {
  portada_titulo: string; portada_texto: string; id_portada: string | null; mision: string; vision: string; consejo_intro: string;
  plan: { titulo: string; texto: string }[]; actividades: string; id_reglamento: string | null;
  correo: string; telefono: string; direccion: string; enlaces: Par[]; redes: Par[];
};

export const SITIO_INICIAL: Sitio = {
  portada_titulo: "Rehabilitación cardíaca para todas las Américas",
  portada_texto: "Somos el consejo de la Sociedad Interamericana de Cardiología que impulsa la salud cardiovascular a través de la rehabilitación, la docencia y la investigación.",
  id_portada: null,
  mision:
    "Promover e impulsar la salud cardiovascular a través de la rehabilitación cardíaca y disminuir la morbimortalidad, desarrollando estrategias, medidas e intervenciones para ser implementadas en las Américas como políticas de salud regional y nacional de los países miembros, basadas en modelos de gestión eficientes, equitativos, universales y con elevados estándares de calidad, sustentados en programas de educación, con alto grado de profesionalismo y responsabilidad social.",
  vision:
    "Posicionar la rehabilitación cardiovascular como una intervención de alto impacto en el manejo de las enfermedades cardiovasculares, disminuyendo sus barreras de acceso para aumentar su utilización, fomentando la docencia, capacitación e investigación.\nFortalecer la implementación de los componentes centrales de los programas de rehabilitación cardiovascular en los países de América.",
  consejo_intro: "Parte de la Sociedad Interamericana de Cardiología, reúne a especialistas en rehabilitación cardíaca de todo el continente.",
  plan: [
    { titulo: "Reunión anual", texto: "Se lleva a cabo durante el Congreso de la Sociedad Interamericana de Cardiología del año correspondiente." },
    { titulo: "Taller", texto: "Se dicta tanto en el marco del Congreso Anual como en los congresos de los países miembros." },
    { titulo: "Reuniones periódicas", texto: "Al menos dos al año, presenciales o por medios electrónicos, para organizar y analizar el plan de trabajo anual." },
    { titulo: "Informe anual", texto: "El coordinador del Consejo presenta un informe de las actividades ante la directiva de la Sociedad Interamericana de Cardiología." },
  ],
  actividades: "Eventos científicos\nEducación y capacitación\nInvestigación colaborativa\nPublicaciones\nIncorporación de nuevos miembros\nEducación médica continua\nPautas para la creación de centros de rehabilitación",
  id_reglamento: null,
  correo: "siac@siacardio.com",
  telefono: "(+52) 55 5513 5177",
  direccion: "Calle Juan Badiano 1\nCiudad de México, México",
  enlaces: [
    { texto: "Sociedad Interamericana de Cardiología", url: "/siac" },
    { texto: "Academia SIAC", url: "/siac/academia-siac" },
    { texto: "Calendario científico", url: "/siac/calendario" },
    { texto: "Revista Interamericana de Cardiología", url: "https://www.revistainteramericanacardiologia.com/" },
  ],
  redes: [
    { texto: "Facebook", url: "https://www.facebook.com/SIAC.cardio" },
    { texto: "Instagram", url: "https://www.instagram.com/siac.cardio" },
    { texto: "YouTube", url: "https://www.youtube.com/c/SIACtv/videos" },
    { texto: "X", url: "https://x.com/siac_cardio" },
  ],
};

export const lineas = (t: string) => t.split("\n").map((l) => l.trim()).filter(Boolean);
export const enlaceTelefono = (t: string) => `tel:${t.replace(/[^\d+]/g, "")}`;
export const enlaceMapa = (d: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lineas(d).join(", "))}`;
