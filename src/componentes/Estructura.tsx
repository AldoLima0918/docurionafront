import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Asistente } from "./Asistente";
import { Cargando, Enlazado } from "./comunes";
import { enlaceTelefono, NOMBRE } from "@/config/consejo";
import { consultaSitio, useSitio } from "@/lib/sitio";

const MENU = [
  { a: "/formacion", texto: "Formación" },
  { a: "/publicaciones", texto: "Noticias" },
  { a: "/galeria", texto: "Galería" },
  { a: "/consejo", texto: "El Consejo" },
  { a: "/siac", texto: "La SIAC" },
  { a: "/contacto", texto: "Contacto" },
];

function Cabecera() {
  const [abierto, setAbierto] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setAbierto(false), [pathname]);
  useEffect(() => {
    if (!abierto) return;
    const cerrar = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(false);
    window.addEventListener("keydown", cerrar);
    return () => window.removeEventListener("keydown", cerrar);
  }, [abierto]);
  const clase = ({ isActive }: { isActive: boolean }) =>
    `inline-flex min-h-11 items-center border-b-2 font-medium transition-colors hover:text-siac ${isActive ? "border-siac text-siac" : "border-transparent text-marino"}`;
  return (
    <header className="sticky top-0 z-30 border-b border-linea bg-white">
      <div className="caja flex h-20 items-center justify-between gap-6">
        <Link to="/" aria-label={`${NOMBRE}, inicio`} className="shrink-0"><img src="/images/logo-consejo.webp" alt="" width={900} height={246} className="h-12 w-auto sm:h-14" /></Link>
        <nav aria-label="Principal" className="hidden gap-7 lg:flex">
          {MENU.map((m) => <NavLink key={m.a} to={m.a} className={clase}>{m.texto}</NavLink>)}
        </nav>
        <button type="button" className="grid size-11 place-items-center rounded-lg text-marino lg:hidden" aria-expanded={abierto} aria-controls="menu-movil" aria-label={abierto ? "Cerrar menú" : "Abrir menú"} onClick={() => setAbierto(!abierto)}>
          {abierto ? <X /> : <Menu />}
        </button>
      </div>
      {abierto && (
        <nav id="menu-movil" aria-label="Principal" className="caja absolute inset-x-0 top-full flex flex-col items-start gap-1 border-b border-linea bg-white py-4 text-xl lg:hidden">
          {MENU.map((m) => <NavLink key={m.a} to={m.a} className={clase}>{m.texto}</NavLink>)}
        </nav>
      )}
    </header>
  );
}

function Pie() {
  const sitio = useSitio();
  const enlace = "inline-flex min-h-8 items-center text-white/85 underline-offset-4 hover:text-white hover:underline";
  return (
    <footer className="sobre-marino bg-marino-hondo text-white">
      <div className="caja grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1.3fr_.7fr]">
        <div>
          <img src="/images/siac-blanco.png" alt="SIAC, Sociedad Interamericana de Cardiología" className="h-20 w-auto" loading="lazy" />
          <p className="mt-5 max-w-64 text-white/85">{NOMBRE} de la Sociedad Interamericana de Cardiología.</p>
        </div>
        <div>
          <h2 className="text-xl">Contacto</h2>
          <ul className="mt-3">
            <li><a className={enlace} href={`mailto:${sitio.correo}`}>{sitio.correo}</a></li>
            {sitio.telefono && <li><a className={enlace} href={enlaceTelefono(sitio.telefono)}>{sitio.telefono}</a></li>}
          </ul>
        </div>
        <div>
          <h2 className="text-xl">Enlaces</h2>
          <ul className="mt-3">{sitio.enlaces.map((s) => <li key={s.url}><Enlazado className={enlace} url={s.url}>{s.texto}</Enlazado></li>)}</ul>
        </div>
        <div>
          <h2 className="text-xl">Redes</h2>
          <ul className="mt-3">{sitio.redes.map((s) => <li key={s.url}><a className={enlace} href={s.url} target="_blank" rel="noopener noreferrer">{s.texto}</a></li>)}</ul>
        </div>
      </div>
      <div className="border-t border-white/15"><p className="caja py-5 text-base text-white/75">© {new Date().getFullYear()} SIAC. Todos los derechos reservados.</p></div>
    </footer>
  );
}

export function Estructura() {
  const { isPending } = useQuery(consultaSitio);
  if (isPending) return <Cargando />;
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#contenido" className="boton boton-siac fixed left-4 top-4 z-50 -translate-y-24 focus:translate-y-0">Saltar al contenido</a>
      <Cabecera />
      <main id="contenido" tabIndex={-1} className="flex-1 outline-none"><Outlet /></main>
      <Pie />
      <Asistente />
    </div>
  );
}
