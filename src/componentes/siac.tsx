import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, ChevronDown, Search } from "lucide-react";
import { bandera, nombrePais } from "@/config/paises";
import { publica, urlArchivo, type Articulo, type Pagina } from "@/lib/api";
import { fechaLarga, sinTildes } from "@/lib/formato";
import { Cargando, Fallo } from "./comunes";
import { t } from "@/lib/idioma";

const VISTAS = [{ a: "/siac/articulos", texto: t("Artículos y webinars") }, { a: "/siac/calendario", texto: t("Calendario científico") }];

/** Menú de La SIAC, igual en todas sus vistas. */
export function MenuSiac() {
  const { data } = useQuery({ queryKey: ["paginas"], queryFn: publica.paginas });
  const { pathname } = useLocation();
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => { if (menu.current) menu.current.open = false; }, [pathname]);
  const paginas = data ?? [];
  const enConsejo = paginas.some((p) => p.seccion === "consejo" && pathname === `/siac/${p.slug}`);
  const enlaces = [...paginas.filter((p) => p.seccion === "menu").map((p) => ({ a: `/siac/${p.slug}`, texto: p.titulo })), ...VISTAS];
  const lista = (
    <ul>
      {enlaces.map((m) => <li key={m.a}><NavLink to={m.a} className={({ isActive }) => `block border-l-[3px] py-2 pl-4 leading-snug transition-colors ${isActive || (enConsejo && m.a === "/siac/consejos") ? "border-siac font-bold text-siac" : "border-linea text-marino hover:border-marino"}`}>{m.texto}</NavLink></li>)}
    </ul>
  );
  return (
    <nav aria-label={t("La SIAC")}>
      <details ref={menu} className="group rounded-xl border border-linea lg:hidden">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between px-4 font-bold text-marino [&::-webkit-details-marker]:hidden">{t("Más sobre la SIAC")}<ChevronDown className="size-5 transition-transform group-open:rotate-180" aria-hidden="true" /></summary>
        <div className="px-4 pb-4">{lista}</div>
      </details>
      <div className="sticky top-28 hidden lg:block">{lista}</div>
    </nav>
  );
}

export function MarcoSiac({ children }: { children: React.ReactNode }) {
  return <div className="caja grid gap-10 py-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16 lg:py-16"><MenuSiac /><div className="min-w-0">{children}</div></div>;
}

export function Buscador({ valor, cambiar, texto }: { valor: string; cambiar: (v: string) => void; texto: string }) {
  return (
    <label className="relative block w-full sm:max-w-sm">
      <span className="sr-only">{texto}</span>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-gris" aria-hidden="true" />
      <input type="search" value={valor} onChange={(e) => cambiar(e.target.value)} placeholder={texto} className="min-h-12 w-full rounded-lg border-[1.5px] border-borde bg-white pl-11 pr-3 placeholder:text-gris" />
    </label>
  );
}

export function TarjetaArticulo({ a }: { a: Articulo }) {
  return (
    <article className="group relative">
      {a.id_imagen ? <div className="overflow-hidden rounded-2xl"><img src={urlArchivo(a.id_imagen)} alt="" loading="lazy" className="acerca aspect-[16/10] w-full bg-bruma object-cover" /></div>
        : <div className="grid aspect-[16/10] place-items-center rounded-2xl bg-celeste/40"><img src="/images/corredor.webp" alt="" className="w-[28%]" loading="lazy" /></div>}
      <h3 className="mt-4 text-xl text-marino"><Link to={`/siac/articulos/${a.slug}`} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline">{a.titulo}</Link></h3>
      <p className="mt-1.5 text-base text-gris">{[a.autor, fechaLarga(a.fecha)].filter(Boolean).join(" · ")}</p>
    </article>
  );
}

/** Un tema en el idioma del sitio. Para filtrar se usa siempre el original. */
export const nombreTema = (a: Articulo, tema: string) => a.temas_texto?.[a.temas.indexOf(tema)] ?? tema;

export const rejilla = "grid gap-x-7 gap-y-10 sm:grid-cols-2 xl:grid-cols-3";

/** Los últimos artículos de un tema, dentro de una página. */
export function ArticulosDeTema({ titulo, tema }: { titulo: string; tema: string }) {
  const { data } = useQuery({ queryKey: ["articulos"], queryFn: publica.articulos });
  const lista = (data ?? []).filter((a) => a.temas.includes(tema));
  if (!lista.length) return null;
  return (
    <section>
      <h2 className="titulo-2 mb-7 text-marino">{titulo || nombreTema(lista[0], tema)}</h2>
      <ul className={rejilla}>{lista.slice(0, 6).map((a) => <li key={a.id}><TarjetaArticulo a={a} /></li>)}</ul>
      {lista.length > 6 && <Link to={`/siac/articulos?tema=${encodeURIComponent(tema)}`} className="boton boton-linea mt-9">{t("Ver los {0}", lista.length)}<ArrowRight className="size-5" aria-hidden="true" /></Link>}
    </section>
  );
}

const FONDOS = ["bg-marino", "bg-siac", "bg-[#0b6088]"];

function TarjetaConsejo({ c, fondo }: { c: Pagina; fondo: string }) {
  const { autoridad: d } = c;
  const pais = d && bandera(d.pais);
  return (
    <article className={`group relative flex h-full flex-col overflow-hidden rounded-3xl ${fondo} text-white shadow-[0_10px_30px_-14px_rgb(0_42_78/.5)] transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_45px_-16px_rgb(0_42_78/.6)]`}>
      <div className="m-2 overflow-hidden rounded-2xl bg-white">
        {c.id_imagen ? <img src={urlArchivo(c.id_imagen)} alt="" loading="lazy" className="acerca aspect-[59/36] w-full object-contain" /> : <div className="grid aspect-[59/36] place-items-center"><img src="/images/corredor.webp" alt="" className="w-1/4" /></div>}
      </div>
      <div className="flex flex-1 flex-col px-6 pb-6 pt-4">
        <h3 className="text-2xl"><Link to={`/siac/${c.slug}`} className="after:absolute after:inset-0">{c.titulo.replace(/^(?:Consejo (?:de )?|Council (?:on|of) |Conselho (?:d[aeo]s? )?)/, "")}</Link></h3>
        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <p className="leading-snug">
            {d && <><span className="block text-base text-white/85">{d.detalle}</span><span className="block font-bold">{d.titulo}</span>{pais && <img src={pais} alt={nombrePais(d.pais)} width={96} height={64} className="mt-2 h-5 w-7.5 rounded-[3px] object-cover" />}</>}
          </p>
          <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-white/15 transition-colors group-hover:bg-white group-hover:text-marino"><ArrowRight className="size-5" /></span>
        </div>
      </div>
    </article>
  );
}

/** Todos los consejos científicos, con buscador. El de Rehabilitación Cardíaca, dueño del sitio, va destacado. */
export function Consejos({ titulo }: { titulo: string }) {
  const { data, error, refetch } = useQuery({ queryKey: ["paginas"], queryFn: publica.paginas });
  const [busca, setBusca] = useState("");
  if (error && !data) return <Fallo error={error} reintentar={refetch} />;
  if (!data) return <Cargando />;
  const todos = data.filter((p) => p.seccion === "consejo");
  const palabras = sinTildes(busca).split(/\s+/).filter(Boolean);
  const lista = todos.map((c, i) => ({ c, fondo: FONDOS[i % 3] })).filter(({ c }) => {
    const texto = sinTildes(`${c.titulo} ${c.autoridad?.titulo ?? ""} ${c.autoridad?.pais ?? ""} ${nombrePais(c.autoridad?.pais ?? "")}`);
    return palabras.every((x) => texto.includes(x));
  });
  return (
    <section>
      <article className="sobre-marino relative isolate mb-12 overflow-hidden rounded-3xl bg-marino text-white">
        <img src="/images/entrenamiento.webp" alt="" className="absolute inset-y-0 right-0 -z-20 size-full object-cover md:w-3/5" />
        <div className="absolute -inset-px -z-10 bg-marino/80 md:bg-transparent md:bg-linear-to-r md:from-marino md:from-42% md:to-marino/10" />
        <div className="max-w-md p-7 sm:p-10">
          <h2 className="titulo-2">{t("Rehabilitación Cardíaca")}</h2>
          <p className="mt-3 text-white/90">{t("Es nuestro consejo: conoce a su directiva, su misión y su plan de trabajo.")}</p>
          <Link to="/consejo" className="boton boton-siac mt-6">{t("Conocer el Consejo")}</Link>
        </div>
      </article>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h2 className="titulo-2 text-marino">{titulo || t("Los otros {0} consejos", todos.length)}</h2>
        <Buscador valor={busca} cambiar={setBusca} texto={t("Especialidad, director o país")} />
      </div>
      {lista.length ? <ul className="aparece grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{lista.map(({ c, fondo }) => <li key={c.id}><TarjetaConsejo c={c} fondo={fondo} /></li>)}</ul>
        : <p role="status" className="py-10 text-gris">{t("Ningún consejo coincide con tu búsqueda.")}</p>}
    </section>
  );
}
