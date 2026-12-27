import { Link } from "react-router-dom";
import { urlArchivo, type Album, type Formacion, type Miembro, type Publicacion } from "@/lib/api";
import { bandera, nombrePais } from "@/config/paises";
import { fechaLarga, iniciales, MODALIDADES, terminado, TIPOS, yaPaso } from "@/lib/formato";
import { t } from "@/lib/idioma";

export function TarjetaFormacion({ f, nivel: Nivel = "h2" }: { f: Formacion; nivel?: "h2" | "h3" }) {
  const datos = [MODALIDADES[f.modalidad], f.duracion].filter(Boolean).join(" · ");
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-white text-tinta shadow-[0_8px_30px_-12px_rgb(0_42_78/.28)] transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_22px_45px_-16px_rgb(0_42_78/.45)]">
      {f.id_imagen
        ? <div className="overflow-hidden"><img src={urlArchivo(f.id_imagen)} alt="" loading="lazy" className="acerca aspect-[16/10] w-full object-cover" /></div>
        : <div className="grid aspect-[16/10] place-items-center bg-celeste/40"><img src="/images/corredor.webp" alt="" className="h-3/5 w-auto" loading="lazy" /></div>}
      <div className="flex flex-1 flex-col p-6">
        <p className="font-bold text-siac">{TIPOS[f.tipo].uno}</p>
        <Nivel className="mt-1 text-2xl text-marino"><Link to={`/formacion/${f.slug}`} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline">{f.titulo}</Link></Nivel>
        {f.resumen && <p className="mt-2 line-clamp-3 text-gris">{f.resumen}</p>}
        <p className="mt-auto pt-5 leading-snug">
          <span className="block font-bold">{terminado(f) ? t("Finalizado") : f.fecha_inicio ? t("Inicia el {0}", fechaLarga(f.fecha_inicio)) : t("Fecha por confirmar")}</span>
          <span className="text-gris">{datos}</span>
        </p>
      </div>
    </article>
  );
}

export function metaPublicacion(p: Publicacion) {
  if (p.tipo === "webinar") return p.fecha_evento ? t(yaPaso(p.fecha_evento) ? "Webinar realizado el {0}" : "Webinar el {0}", fechaLarga(p.fecha_evento)) : t("Webinar");
  return [p.tipo === "noticia" ? t("Noticia") : t("Editorial"), p.autor, fechaLarga(p.fecha)].filter(Boolean).join(" · ");
}

export function FilaPublicacion({ p, nivel: Nivel = "h2" }: { p: Publicacion; nivel?: "h2" | "h3" }) {
  return (
    <article className="group relative grid items-start gap-5 py-7 sm:grid-cols-[13rem_1fr] sm:gap-8">
      <Portada p={p} />
      <div>
        <p className="text-gris">{metaPublicacion(p)}</p>
        <Nivel className="mt-1 text-2xl text-marino"><Link to={`/publicaciones/${p.slug}`} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline">{p.titulo}</Link></Nivel>
        {p.resumen && <p className="mt-2 line-clamp-2 max-w-2xl">{p.resumen}</p>}
      </div>
    </article>
  );
}

export function TarjetaAlbum({ a, nivel: Nivel = "h2" }: { a: Album; nivel?: "h2" | "h3" }) {
  return (
    <article className="group relative">
      {a.fotos[0] && <div className="overflow-hidden rounded-2xl"><img src={urlArchivo(a.fotos[0].id_imagen)} alt="" loading="lazy" className="acerca aspect-[4/3] w-full object-cover" /></div>}
      <Nivel className="mt-4 text-2xl text-marino"><Link to={`/galeria/${a.slug}`} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline">{a.titulo}</Link></Nivel>
      <p className="mt-1 text-gris">{fechaLarga(a.fecha)} · {t(a.fotos.length === 1 ? "{0} foto" : "{0} fotos", a.fotos.length)}</p>
    </article>
  );
}

export function Portada({ p }: { p: Publicacion }) {
  return p.id_imagen
    ? <div className="overflow-hidden rounded-2xl"><img src={urlArchivo(p.id_imagen)} alt="" loading="lazy" className="acerca aspect-[3/2] w-full object-cover" /></div>
    : <div className="grid aspect-[3/2] w-full place-items-center overflow-hidden rounded-2xl bg-celeste/40"><img src="/images/corredor.webp" alt="" className="w-[30%]" loading="lazy" /></div>;
}

export function FichaMiembro({ m, nivel: Nivel = "h3", claro }: { m: Miembro; nivel?: "h3" | "p"; claro?: boolean }) {
  const pais = bandera(m.pais);
  return (
    <div className="flex items-center gap-5">
      <div className="relative shrink-0">
        {m.id_imagen
          ? <img src={urlArchivo(m.id_imagen)} alt="" loading="lazy" className="size-20 rounded-full object-cover" />
          : <span aria-hidden="true" className={`grid size-20 place-items-center rounded-full font-titulo text-2xl font-semibold ${claro ? "bg-white/12 text-white" : "bg-celeste/60 text-marino"}`}>{iniciales(m.nombre)}</span>}
        {pais && <img src={pais} alt="" width={96} height={64} loading="lazy" className={`absolute -right-1 bottom-0 h-6 w-9 rounded object-cover ring-[3px] ${claro ? "ring-marino" : "ring-white"}`} />}
      </div>
      <div>
        <Nivel className={`font-titulo text-xl font-semibold leading-tight ${claro ? "text-white" : "text-marino"}`}>{m.nombre}</Nivel>
        <p className={claro ? "text-white/80" : "text-gris"}>{[m.directiva && m.cargo, nombrePais(m.pais)].filter(Boolean).join(", ")}</p>
      </div>
    </div>
  );
}
