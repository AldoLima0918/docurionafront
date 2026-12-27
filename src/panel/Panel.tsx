import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpenText, ExternalLink, FileText, Languages, LayoutDashboard, LogOut, Menu, MessageSquareText, UserCog, X } from "lucide-react";
import { admin, ErrorApi, sesion } from "@/lib/api";
import { Cargando, Fallo, NoEncontrada } from "@/componentes/comunes";
import { SelectorIdioma } from "@/componentes/idioma";
import { Acceso } from "./Acceso";
import { Biblioteca, Consultas } from "./Asistente";
import { puedeSalir } from "./cambios";
import { Cuentas } from "./Cuentas";
import { Formulario } from "./Formulario";
import { Lista } from "./Lista";
import { Resumen } from "./Resumen";
import { SECCIONES } from "./secciones";
import { TextosSitio } from "./TextosSitio";
import { Traduccion, Traducciones } from "./Traducciones";
import { prefijo, t } from "@/lib/idioma";

const MENU = [
  { ruta: "", titulo: t("Inicio"), Icono: LayoutDashboard },
  ...SECCIONES,
  { ruta: "consultas", titulo: t("Consultas al asistente"), Icono: MessageSquareText },
  { ruta: "biblioteca", titulo: t("Biblioteca"), Icono: BookOpenText },
  { ruta: "sitio", titulo: t("Textos del sitio"), Icono: FileText },
  { ruta: "traducciones", titulo: t("Traducciones"), Icono: Languages },
  { ruta: "cuentas", titulo: t("Cuentas"), Icono: UserCog },
];

function Marco({ usuario, salir }: { usuario: string; salir: () => void }) {
  const [abierto, setAbierto] = useState(false);
  const { pathname } = useLocation();
  const cerrar = useRef<HTMLButtonElement>(null);
  const abrir = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!abierto) return;
    cerrar.current?.focus();
    const tecla = (e: KeyboardEvent) => { if (e.key === "Escape") { setAbierto(false); abrir.current?.focus(); } };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [abierto]);
  const revisarSalida = (e: MouseEvent) => {
    const enlace = (e.target as Element).closest("a[href]");
    if (enlace && !enlace.hasAttribute("target") && !puedeSalir()) { e.preventDefault(); e.stopPropagation(); }
  };
  const actual = MENU.find((m) => m.ruta && pathname.startsWith(`/panel/${m.ruta}`))?.titulo ?? t("Inicio");
  const opcion = "flex min-h-12 w-full items-center gap-3 rounded-xl px-4 font-medium transition-colors";
  return (
    <div className="flex min-h-dvh bg-fondo" onClickCapture={revisarSalida}>
      {abierto && <div className="fixed inset-0 z-40 bg-marino-hondo/60 lg:hidden" onClick={() => setAbierto(false)} />}
      <aside id="menu-panel" className={`fixed inset-y-0 left-0 z-50 flex w-68 shrink-0 flex-col bg-marino text-white transition-[translate,visibility] duration-200 lg:visible lg:sticky lg:top-0 lg:h-dvh lg:translate-x-0 ${abierto ? "" : "invisible -translate-x-full"}`}>
        <div className="flex h-20 shrink-0 items-center justify-between border-b border-r border-linea bg-white px-5">
          <Link to="/panel" onClick={() => setAbierto(false)}><img src="/images/logo-consejo.webp" alt={t("Inicio del panel")} className="h-13 w-auto" /></Link>
          <button ref={cerrar} type="button" aria-label={t("Cerrar menú")} className="grid size-11 place-items-center rounded-xl text-marino hover:bg-bruma lg:hidden" onClick={() => setAbierto(false)}><X className="size-6" /></button>
        </div>
        <nav aria-label={t("Panel")} className="sobre-marino flex-1 space-y-1 overflow-y-auto p-3 pt-5">
          {MENU.map((m) => <NavLink key={m.ruta} to={m.ruta ? `/panel/${m.ruta}` : "/panel"} end={!m.ruta} onClick={() => setAbierto(false)} className={({ isActive }) => `${opcion} ${isActive ? "bg-white text-marino" : "text-white/90 hover:bg-white/12"}`}><m.Icono className="size-5 shrink-0" aria-hidden="true" />{m.titulo}</NavLink>)}
        </nav>
        <div className="sobre-marino space-y-1 border-t border-white/20 p-3">
          <a href={prefijo || "/"} target="_blank" rel="noopener noreferrer" className={`${opcion} text-white/90 hover:bg-white/12`}><ExternalLink className="size-5" aria-hidden="true" />{t("Ver el sitio")}</a>
          <button type="button" onClick={() => { if (puedeSalir()) salir(); }} className={`${opcion} text-white/90 hover:bg-white/12`}><LogOut className="size-5" aria-hidden="true" />{t("Cerrar sesión")}</button>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-linea bg-white px-4 sm:px-8 lg:h-20">
          <button ref={abrir} type="button" aria-label={t("Abrir menú")} aria-controls="menu-panel" aria-expanded={abierto} onClick={() => setAbierto(true)} className="grid size-11 place-items-center rounded-xl text-marino hover:bg-bruma lg:hidden"><Menu className="size-6" /></button>
          <p className="truncate font-bold text-marino">{actual}</p>
          <SelectorIdioma className="ml-auto text-marino hover:bg-bruma" />
          <Link to="/panel/cuentas" title={t("Tu cuenta")} className="flex min-h-11 items-center gap-3 rounded-xl px-2 hover:bg-bruma">
            <span className="hidden max-w-48 truncate font-medium sm:block">{usuario}</span>
            <span className="grid size-10 place-items-center rounded-full bg-marino font-bold uppercase text-white" aria-hidden="true">{usuario[0]}</span>
            <span className="sr-only sm:hidden">{t("Tu cuenta")}</span>
          </Link>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-8 lg:py-10">
          <Routes>
            <Route index element={<Resumen usuario={usuario} />} />
            {SECCIONES.flatMap((s) => [
              <Route key={s.ruta} path={s.ruta} element={<Lista key={s.ruta} seccion={s} />} />,
              <Route key={`${s.ruta}-n`} path={`${s.ruta}/nuevo`} element={<Formulario key={s.ruta} seccion={s} />} />,
              <Route key={`${s.ruta}-e`} path={`${s.ruta}/:id`} element={<Formulario key={s.ruta} seccion={s} />} />,
            ])}
            <Route path="consultas" element={<Consultas />} />
            <Route path="biblioteca" element={<Biblioteca />} />
            <Route path="sitio" element={<TextosSitio />} />
            <Route path="traducciones" element={<Traducciones />} />
            <Route path="traducciones/:ruta/:id" element={<Traduccion />} />
            <Route path="cuentas" element={<Cuentas />} />
            <Route path="*" element={<NoEncontrada volver={{ a: "/panel", texto: t("Ir al panel") }} />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function Panel() {
  const [activa, setActiva] = useState(sesion.activa);
  const [caducada, setCaducada] = useState(false);
  const consultas = useQueryClient();
  const { data: cuenta, isPending, error } = useQuery({ queryKey: ["admin", "sesion"], queryFn: admin.sesion, enabled: activa, staleTime: Infinity });
  // Cualquier consulta rechazada por sesión vencida devuelve al acceso.
  useEffect(() => consultas.getQueryCache().subscribe((e) => {
    const error = e.query.state.error;
    if (e.type === "updated" && e.query.queryKey[0] === "admin" && error instanceof ErrorApi && error.estado === 401) {
      sesion.cerrar();
      setCaducada(true);
      setActiva(false);
    }
  }), [consultas]);
  const salir = () => { sesion.cerrar(); consultas.removeQueries({ queryKey: ["admin"] }); setCaducada(false); setActiva(false); };
  if (!activa) return <Acceso caducada={caducada} entrar={() => { consultas.removeQueries({ queryKey: ["admin"] }); setActiva(true); }} />;
  if (error && !cuenta) return <div className="caja seccion"><Fallo error={error} reintentar={() => consultas.invalidateQueries({ queryKey: ["admin", "sesion"] })} /></div>;
  if (isPending) return <Cargando />;
  return <Marco usuario={cuenta!.usuario} salir={salir} />;
}
