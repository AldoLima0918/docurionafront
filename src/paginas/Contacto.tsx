import { Encabezado, Enlazado, Titulo } from "@/componentes/comunes";
import { enlaceMapa, enlaceTelefono, lineas } from "@/config/consejo";
import { useSitio } from "@/lib/sitio";
import { t } from "@/lib/idioma";

export default function Contacto() {
  const sitio = useSitio();
  return (
    <>
      <Titulo>{t("Contacto")}</Titulo>
      <Encabezado titulo={t("Contacto")} imagen="/images/corazon.webp">{t("Escríbenos por consultas sobre formación, webinars o para sumarte al Consejo.")}</Encabezado>
      <div className="caja seccion grid gap-12 md:grid-cols-2 lg:gap-20">
        <div>
          <a href={`mailto:${sitio.correo}`} className="enlace font-titulo text-3xl font-semibold wrap-anywhere">{sitio.correo}</a>
          {sitio.telefono && <p className="mt-6"><a href={enlaceTelefono(sitio.telefono)} className="enlace">{sitio.telefono}</a></p>}
          {sitio.direccion && <><address className="mt-6 not-italic">{lineas(sitio.direccion).map((l) => <span key={l} className="block">{l}</span>)}</address>
          <a href={enlaceMapa(sitio.direccion)} target="_blank" rel="noopener noreferrer" className="enlace mt-2 inline-block">{t("Ver en el mapa")}</a></>}
        </div>
        <div className="grid gap-10 sm:grid-cols-2">
          {[{ titulo: t("Enlaces"), lista: sitio.enlaces }, { titulo: t("Redes sociales"), lista: sitio.redes }].filter((g) => g.lista.length).map((g) => (
            <div key={g.titulo}>
              <h2 className="text-2xl text-marino">{g.titulo}</h2>
              <ul className="mt-4 space-y-3">{g.lista.map((e) => <li key={e.url}><Enlazado url={e.url} className="enlace">{e.texto}</Enlazado></li>)}</ul>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
