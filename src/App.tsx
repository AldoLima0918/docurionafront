import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Estructura } from "@/componentes/Estructura";
import { Cargando, NoEncontrada } from "@/componentes/comunes";
import { ErrorApi } from "@/lib/api";
import { cargarTextosPanel, prefijo } from "@/lib/idioma";
import Inicio from "@/paginas/Inicio";
import Consejo from "@/paginas/Consejo";
import Formacion from "@/paginas/Formacion";
import FormacionDetalle from "@/paginas/FormacionDetalle";
import Publicaciones from "@/paginas/Publicaciones";
import PublicacionDetalle from "@/paginas/PublicacionDetalle";
import Galeria, { AlbumDetalle } from "@/paginas/Galeria";
import Siac from "@/paginas/Siac";
import Articulos, { ArticuloDetalle } from "@/paginas/Articulos";
import Calendario, { EventoDetalle } from "@/paginas/Calendario";
import Contacto from "@/paginas/Contacto";
// El panel solo lo usa el Consejo: no se descarga en las visitas públicas.
const Panel = lazy(async () => { await cargarTextosPanel(); return import("@/panel/Panel"); });

const cliente = new QueryClient({
  defaultOptions: { queries: { staleTime: 60_000, retry: (n, e) => n < 2 && !(e instanceof ErrorApi && e.estado >= 400 && e.estado < 500) } },
});

function SubirAlNavegar() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" }); }, [pathname]);
  return null;
}

export default function App() {
  return (
    <QueryClientProvider client={cliente}>
      <BrowserRouter basename={prefijo || "/"}>
        <SubirAlNavegar />
        <Routes>
          <Route element={<Estructura />}>
            <Route index element={<Inicio />} />
            <Route path="consejo" element={<Consejo />} />
            <Route path="formacion" element={<Formacion />} />
            <Route path="formacion/:slug" element={<FormacionDetalle />} />
            <Route path="publicaciones" element={<Publicaciones />} />
            <Route path="publicaciones/:slug" element={<PublicacionDetalle />} />
            <Route path="galeria" element={<Galeria />} />
            <Route path="galeria/:slug" element={<AlbumDetalle />} />
            <Route path="siac" element={<Siac />} />
            <Route path="siac/articulos" element={<Articulos />} />
            <Route path="siac/articulos/:slug" element={<ArticuloDetalle />} />
            <Route path="siac/calendario" element={<Calendario />} />
            <Route path="siac/calendario/:slug" element={<EventoDetalle />} />
            <Route path="siac/:slug" element={<Siac />} />
            <Route path="contacto" element={<Contacto />} />
            <Route path="*" element={<NoEncontrada />} />
          </Route>
          <Route path="panel/*" element={<Suspense fallback={<Cargando />}><Panel /></Suspense>} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
