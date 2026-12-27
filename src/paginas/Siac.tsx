import { Link, Navigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { BloquePagina } from "@/componentes/bloques";
import { Encabezado, EstadoDetalle, NoEncontrada, Titulo } from "@/componentes/comunes";
import { MarcoSiac } from "@/componentes/siac";
import { publica, urlArchivo } from "@/lib/api";

export default function Siac() {
  const { slug } = useParams();
  const lista = useQuery({ queryKey: ["paginas"], queryFn: publica.paginas });
  const { data: p, error, refetch } = useQuery({ queryKey: ["paginas", slug], queryFn: () => publica.paginaDetalle(slug!), enabled: !!slug });
  if (!slug) {
    if (!lista.data) return <EstadoDetalle error={lista.error} reintentar={lista.refetch} volver={{ a: "/", texto: "Ir al inicio" }} />;
    const primera = lista.data.find((x) => x.seccion === "menu");
    return primera ? <Navigate to={`/siac/${primera.slug}`} replace /> : <NoEncontrada />;
  }
  if (!p) return <EstadoDetalle error={error} reintentar={refetch} volver={{ a: "/siac", texto: "Ver las páginas de la SIAC" }} />;
  const consejo = p.seccion === "consejo";
  return (
    <>
      <Titulo>{p.titulo}</Titulo>
      <Encabezado titulo={p.titulo} imagen={consejo || slug === "consejos" ? "/images/congreso.webp" : "/images/bienvenida.webp"}
        antes={consejo && <Link to="/siac/consejos" className="mb-4 inline-flex min-h-11 items-center gap-2 font-bold underline-offset-4 hover:underline"><ArrowLeft className="size-5" aria-hidden="true" />Consejos científicos</Link>}>{p.resumen}</Encabezado>
      <MarcoSiac>
        {/* La clave reinicia «Ver todos» al cambiar de página. */}
        <div key={p.slug} className="space-y-16">
          {consejo && p.id_imagen && <img src={urlArchivo(p.id_imagen)} alt={`Logo de ${p.titulo}`} className="w-full max-w-sm rounded-2xl border border-linea bg-white" />}
          {p.bloques.map((b, i) => <BloquePagina key={i} b={b} />)}
        </div>
      </MarcoSiac>
    </>
  );
}
