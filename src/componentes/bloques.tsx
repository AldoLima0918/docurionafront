import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { bandera, nombrePais } from "@/config/paises";
import { urlArchivo, type Bloque, type Elemento } from "@/lib/api";
import { iniciales } from "@/lib/formato";
import { Enlazado, Prosa } from "./comunes";
import { ArticulosDeTema, Consejos } from "./siac";
import { t } from "@/lib/idioma";

function Pais({ nombre }: { nombre: string }) {
  if (!nombre) return null;
  const imagen = bandera(nombre);
  return <span className="inline-flex items-center gap-2">{imagen && <img src={imagen} alt="" width={96} height={64} className="h-4 w-6 rounded-[2px] object-cover ring-1 ring-tinta/10" />}{nombrePais(nombre)}</span>;
}

function Linea({ items }: { items: Elemento[] }) {
  return (
    <ol className="relative space-y-12 border-l-2 border-celeste pl-7 sm:space-y-16 sm:pl-10">
      {items.map((x, i) => (
        <li key={i} className="relative">
          <span aria-hidden="true" className="absolute -left-[calc(1.75rem+9px)] top-3 size-4 rounded-full border-[3px] border-white bg-siac ring-2 ring-siac sm:-left-[calc(2.5rem+9px)]" />
          <div className={x.imagen ? "grid items-start gap-x-10 gap-y-5 lg:grid-cols-[1fr_18rem]" : ""}>
            <div>
              {x.detalle && <p className="font-titulo text-4xl font-semibold leading-none text-siac">{x.detalle}</p>}
              <h3 className="mt-2 text-2xl text-marino">{x.titulo}</h3>
              {x.texto && <p className="mt-3 max-w-2xl whitespace-pre-line">{x.texto}</p>}
            </div>
            {x.imagen && <img src={urlArchivo(x.imagen)} alt="" loading="lazy" className="max-h-72 w-full max-w-md rounded-xl object-contain object-left" />}
          </div>
        </li>
      ))}
    </ol>
  );
}

function Personas({ items }: { items: Elemento[] }) {
  if (items.some((x) => x.imagen)) return (
    <ul className="grid gap-x-7 gap-y-9 min-[30rem]:grid-cols-2 xl:grid-cols-3">
      {items.map((x, i) => (
        <li key={i}>
          {x.imagen ? <img src={urlArchivo(x.imagen)} alt="" loading="lazy" className="aspect-square w-full max-w-64 rounded-full bg-bruma object-cover object-top" />
            : <span aria-hidden="true" className="grid aspect-square w-full max-w-64 place-items-center rounded-full bg-bruma font-titulo text-5xl text-marino">{iniciales(x.titulo)}</span>}
          {x.detalle && <p className="mt-4 font-bold leading-snug text-siac">{x.detalle}</p>}
          <h3 className="mt-1 text-2xl text-marino">{x.titulo}</h3>
          <p className="mt-1 text-gris"><Pais nombre={x.pais} /></p>
          {x.texto && <Correo texto={x.texto} />}
        </li>
      ))}
    </ul>
  );
  return (
    <ul className="grid gap-x-10 border-t border-linea sm:grid-cols-2">
      {items.map((x, i) => (
        <li key={i} className="border-b border-linea py-4">
          {x.detalle && <p className="text-base font-bold text-siac">{x.detalle}</p>}
          <p className="font-titulo text-xl font-semibold leading-tight text-marino">{x.titulo}</p>
          <p className="mt-1 text-gris"><Pais nombre={x.pais} /></p>
          {x.texto && <Correo texto={x.texto} />}
        </li>
      ))}
    </ul>
  );
}

function Correo({ texto }: { texto: string }) {
  return <p className="mt-1 [overflow-wrap:anywhere]">{/^\S+@\S+\.\S+$/.test(texto) ? <a className="enlace font-normal" href={`mailto:${texto}`}>{texto}</a> : texto}</p>;
}

function Logos({ items }: { items: Elemento[] }) {
  return (
    <ul className="grid grid-cols-2 gap-5 sm:grid-cols-3 xl:grid-cols-4">
      {items.map((x, i) => {
        const imagen = x.imagen && <img src={urlArchivo(x.imagen)} alt={x.titulo} loading="lazy" className="w-full rounded-xl" />;
        return <li key={i}>{x.url ? <Enlazado url={x.url} className="block h-full rounded-xl transition-opacity hover:opacity-80">{imagen || <span className="enlace">{x.titulo}</span>}</Enlazado> : imagen || x.titulo}</li>;
      })}
    </ul>
  );
}

const PRIMERAS = 9;
function Tarjetas({ items, titulo }: { items: Elemento[]; titulo: string }) {
  const [todas, setTodas] = useState(false);
  return (
    <>
      <ul className="grid gap-7 sm:grid-cols-2 xl:grid-cols-3">
        {(todas ? items : items.slice(0, PRIMERAS)).map((x, i) => (
          <li key={i} className="group relative">
            {x.imagen ? <img src={urlArchivo(x.imagen)} alt="" loading="lazy" className="aspect-[16/10] w-full rounded-xl bg-bruma object-cover" />
              : <div className="grid aspect-[16/10] place-items-center rounded-xl bg-celeste/40"><img src="/images/corredor.webp" alt="" className="h-1/2 w-auto" loading="lazy" /></div>}
            <h3 className="mt-3 text-xl text-marino">{x.url ? <Enlazado url={x.url} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline">{x.titulo}</Enlazado> : x.titulo}</h3>
            {x.detalle && <p className="mt-1.5 text-base text-gris">{x.detalle}</p>}
            {x.texto && <p className="mt-2">{x.texto}</p>}
          </li>
        ))}
      </ul>
      {!todas && items.length > PRIMERAS && <button type="button" className="boton boton-linea mt-8" aria-label={titulo ? t("Ver los {0} elementos de {1}", items.length, titulo) : t("Ver los {0} elementos", items.length)} onClick={() => setTodas(true)}>{t("Ver los {0}", items.length)}</button>}
    </>
  );
}

const idVideo = (url: string | null) => /(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/.exec(url ?? "")?.[1];
const idPodcast = (url: string | null) => /open\.spotify\.com\/(?:[\w-]+\/)?episode\/(\w+)/.exec(url ?? "")?.[1];
function Videos({ items }: { items: Elemento[] }) {
  return (
    <ul className="grid gap-8 lg:grid-cols-2">
      {items.map((x, i) => {
        const id = idVideo(x.url);
        const podcast = idPodcast(x.url);
        return (
          <li key={i}>
            {id && <iframe src={`https://www.youtube-nocookie.com/embed/${id}`} title={x.titulo} loading="lazy" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" className="aspect-video w-full rounded-xl bg-marino-hondo" />}
            {podcast && <iframe src={`https://open.spotify.com/embed/episode/${podcast}`} title={x.titulo} loading="lazy" allow="encrypted-media; fullscreen" className="h-[152px] w-full rounded-xl" />}
            <h3 className="mt-3 text-xl text-marino">{x.titulo}</h3>
            {!id && !podcast && x.url && <Enlazado url={x.url} className="enlace mt-1 inline-flex items-center gap-1">{t("Abrir")}<ArrowUpRight className="size-4" aria-hidden="true" /></Enlazado>}
          </li>
        );
      })}
    </ul>
  );
}

export function BloquePagina({ b }: { b: Bloque }) {
  if (b.tipo === "articulos") return <ArticulosDeTema titulo={b.titulo} tema={b.tema ?? ""} />;
  if (b.tipo === "consejos") return <Consejos titulo={b.titulo} />;
  if (!b.titulo && !b.contenido && !b.items.length) return null;
  return (
    <section>
      {b.titulo && <h2 className="titulo-2 mb-7 text-marino">{b.titulo}</h2>}
      {b.contenido && <div className={`max-w-3xl ${b.items.length ? "mb-8" : ""}`}><Prosa html={b.contenido} /></div>}
      {b.items.length > 0 && (b.tipo === "linea" ? <Linea items={b.items} /> : b.tipo === "personas" ? <Personas items={b.items} /> : b.tipo === "logos" ? <Logos items={b.items} />
        : b.tipo === "tarjetas" ? <Tarjetas items={b.items} titulo={b.titulo} /> : b.tipo === "videos" ? <Videos items={b.items} /> : null)}
    </section>
  );
}
