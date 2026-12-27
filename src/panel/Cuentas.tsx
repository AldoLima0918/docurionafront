import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Copy, Eye, EyeOff, KeyRound, Plus, RefreshCw, Trash2, X } from "lucide-react";
import { Cargando, Fallo } from "@/componentes/comunes";
import { admin, type Cuenta } from "@/lib/api";
import { Aviso, CabeceraPanel, entrada, icono, tarjeta } from "./ui";
import { local, prefijo, t } from "@/lib/idioma";

type Accion = { tipo: "crear" } | { tipo: "contrasena" | "eliminar"; cuenta: Cuenta };
type Entrega = { usuario: string; contrasena: string; nueva: boolean };

const fechaHora = new Intl.DateTimeFormat(local, { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
const ultimoAcceso = (c: Cuenta) => (c.ultimo_acceso ? t("Último ingreso: {0}", fechaHora.format(new Date(c.ultimo_acceso))) : t("Sin ingresos registrados"));

/** 16 caracteres al azar, sin los que se confunden al leerlos (l, 1, o, 0). */
function generar() {
  const letras = "abcdefghijkmnpqrstuvwxyz23456789";
  const clave = [...crypto.getRandomValues(new Uint8Array(16))].map((n) => letras[n % letras.length]).join("");
  return clave.match(/.{4}/g)!.join("-");
}

function Dialogo({ titulo, cerrar, children }: { titulo: string; cerrar: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => { if (!ref.current?.open) ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} aria-labelledby={id} onClose={cerrar} className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl p-6 text-tinta backdrop:bg-marino-hondo/60 sm:p-8">
      <div className="mb-5 flex items-start justify-between gap-4">
        <h2 id={id} className="text-3xl text-marino">{titulo}</h2>
        <button type="button" aria-label={t("Cerrar")} className={`${icono} -mr-2 -mt-1.5`} onClick={cerrar}><X className="size-5" /></button>
      </div>
      {children}
    </dialog>
  );
}

function CampoContrasena({ etiqueta, valor, cambiar, actual }: { etiqueta: string; valor: string; cambiar: (v: string) => void; actual?: boolean }) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  return (
    <div>
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-x-4">
        <label htmlFor={id} className="font-bold">{etiqueta}</label>
        {!actual && <button type="button" className="inline-flex min-h-9 items-center gap-1.5 font-bold text-siac hover:underline" onClick={() => { cambiar(generar()); setVisible(true); }}><RefreshCw className="size-4" aria-hidden="true" />{t("Generar una segura")}</button>}
      </div>
      <div className="relative">
        <input id={id} type={visible ? "text" : "password"} required minLength={actual ? undefined : 10} autoComplete={actual ? "current-password" : "new-password"} aria-describedby={actual ? undefined : `${id}-a`} value={valor} onChange={(e) => cambiar(e.target.value)} className={`${entrada} pr-13`} />
        <button type="button" aria-label={visible ? t("Ocultar contraseña") : t("Mostrar contraseña")} onClick={() => setVisible(!visible)} className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-xl text-gris hover:text-marino">{visible ? <EyeOff className="size-5" /> : <Eye className="size-5" />}</button>
      </div>
      {!actual && <p id={`${id}-a`} className="mt-1.5 text-base text-gris">{t("Al menos 10 caracteres.")}</p>}
    </div>
  );
}

function FormularioCuenta({ cuenta, cerrar, listo }: { cuenta?: Cuenta; cerrar: () => void; listo: (e: Entrega) => Promise<void> }) {
  const [usuario, setUsuario] = useState("");
  const [actual, setActual] = useState("");
  const [nueva, setNueva] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setEnviando(true);
    setError("");
    try {
      if (cuenta) await admin.cambiarContrasena(cuenta.id, nueva, cuenta.propia ? actual : undefined);
      else await admin.crearCuenta(usuario.trim(), nueva);
      await listo({ usuario: cuenta?.usuario ?? usuario.trim(), contrasena: nueva, nueva: !cuenta });
    } catch (err) { setError((err as Error).message); setEnviando(false); }
  };
  return (
    <form onSubmit={enviar} className="space-y-5">
      {cuenta && !cuenta.propia && <p>{t("La contraseña anterior de «{0}» dejará de funcionar y se cerrarán sus sesiones abiertas.", cuenta.usuario)}</p>}
      {!cuenta && <label className="block font-bold">{t("Usuario")}<input autoFocus required maxLength={80} autoComplete="off" autoCapitalize="none" value={usuario} onChange={(e) => setUsuario(e.target.value)} className={`${entrada} mt-1.5`} /></label>}
      {cuenta?.propia && <CampoContrasena actual etiqueta={t("Contraseña actual")} valor={actual} cambiar={setActual} />}
      <CampoContrasena etiqueta={cuenta ? t("Contraseña nueva") : t("Contraseña")} valor={nueva} cambiar={setNueva} />
      {error && <Aviso tipo="mal">{error}</Aviso>}
      <div className="flex flex-wrap gap-3 pt-1">
        <button className="boton boton-siac" disabled={enviando}>{enviando ? t("Guardando…") : cuenta ? t("Cambiar contraseña") : t("Crear cuenta")}</button>
        <button type="button" className="boton text-gris hover:text-marino" onClick={cerrar}>{t("Cancelar")}</button>
      </div>
    </form>
  );
}

function DatosEntrega({ entrega, cerrar }: { entrega: Entrega; cerrar: () => void }) {
  const [copia, setCopia] = useState<"" | "bien" | "mal">("");
  const enlace = `${location.origin}${prefijo}/panel`;
  const copiar = () => navigator.clipboard.writeText(t("Panel: {0}\nUsuario: {1}\nContraseña: {2}", enlace, entrega.usuario, entrega.contrasena)).then(() => setCopia("bien"), () => setCopia("mal"));
  return (
    <>
      <p>{t("Entrega estos datos a la persona. Al cerrar esta ventana ya no podrás ver la contraseña.")}</p>
      <dl className="mt-5 space-y-3 rounded-xl bg-bruma p-5">
        {[[t("Panel"), enlace], [t("Usuario"), entrega.usuario], [t("Contraseña"), entrega.contrasena]].map(([k, v]) => <div key={k}><dt className="text-base text-gris">{k}</dt><dd className="font-bold wrap-anywhere">{v}</dd></div>)}
      </dl>
      {copia === "mal" && <div className="mt-4"><Aviso tipo="mal">{t("El navegador no permitió copiar. Selecciona los datos y cópialos a mano.")}</Aviso></div>}
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" className="boton boton-siac" onClick={copiar}>{copia === "bien" ? <Check className="size-5" aria-hidden="true" /> : <Copy className="size-5" aria-hidden="true" />}<span aria-live="polite">{copia === "bien" ? t("Datos copiados") : t("Copiar datos")}</span></button>
        <button type="button" className="boton boton-linea" onClick={cerrar}>{t("Listo")}</button>
      </div>
    </>
  );
}

function Eliminar({ cuenta, cerrar, listo }: { cuenta: Cuenta; cerrar: () => void; listo: () => Promise<void> }) {
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const eliminar = async () => {
    setEnviando(true);
    try { await admin.eliminarCuenta(cuenta.id); await listo(); }
    catch (err) { setError((err as Error).message); setEnviando(false); }
  };
  return (
    <>
      <p>{t("«{0}» ya no podrá entrar al panel. El contenido que publicó se conserva.", cuenta.usuario)}</p>
      {error && <div className="mt-4"><Aviso tipo="mal">{error}</Aviso></div>}
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" autoFocus className="boton boton-linea" onClick={cerrar}>{t("Cancelar")}</button>
        <button type="button" className="boton bg-red-700 text-white hover:bg-red-800" disabled={enviando} onClick={eliminar}>{enviando ? t("Eliminando…") : t("Eliminar cuenta")}</button>
      </div>
    </>
  );
}

const Inicial = ({ c, propia }: { c: Cuenta; propia?: boolean }) => <span className={`grid shrink-0 place-items-center rounded-full font-bold uppercase ${propia ? "size-16 bg-marino text-2xl text-white" : "size-12 bg-bruma text-marino"}`} aria-hidden="true">{c.usuario[0]}</span>;

export function Cuentas() {
  const { data, error, refetch } = useQuery({ queryKey: ["admin", "cuentas"], queryFn: admin.cuentas });
  const consultas = useQueryClient();
  const [accion, setAccion] = useState<Accion | null>(null);
  const [entrega, setEntrega] = useState<Entrega | null>(null);
  const [aviso, setAviso] = useState("");
  const abrir = (a: Accion) => { setAviso(""); setAccion(a); };
  const cerrar = () => { setAccion(null); setEntrega(null); };
  const actualizar = () => consultas.invalidateQueries({ queryKey: ["admin", "cuentas"] });
  const propia = data?.find((c) => c.propia);
  const otras = data?.filter((c) => !c.propia) ?? [];
  return (
    <>
      <CabeceraPanel titulo={t("Cuentas")} texto={t("Personas que pueden entrar al panel y editar el sitio.")}><button type="button" className="boton boton-siac" onClick={() => abrir({ tipo: "crear" })}><Plus className="size-5" aria-hidden="true" />{t("Nueva cuenta")}</button></CabeceraPanel>
      {aviso && <div className="mb-5"><Aviso tipo="bien">{aviso}</Aviso></div>}
      {error && !data ? <Fallo error={error} reintentar={refetch} /> : !data || !propia ? <Cargando /> : (
        <>
          <section aria-labelledby="t-propia" className={`${tarjeta} flex flex-wrap items-center gap-x-5 gap-y-4 p-5 sm:p-7`}>
            <Inicial c={propia} propia />
            <div className="min-w-48 flex-1">
              <h2 id="t-propia" className="font-sans text-base font-medium text-gris">{t("Tu cuenta")}</h2>
              <p className="text-2xl font-bold leading-tight text-marino wrap-anywhere">{propia.usuario}</p>
              <p className="mt-1 text-base text-gris">{ultimoAcceso(propia)}</p>
            </div>
            <button type="button" className="boton boton-linea" onClick={() => abrir({ tipo: "contrasena", cuenta: propia })}><KeyRound className="size-5" aria-hidden="true" />{t("Cambiar contraseña")}</button>
          </section>
          <h2 className="mb-4 mt-9 text-2xl text-marino">{t("Otras personas con acceso")}</h2>
          {otras.length ? (
            <ul className={`${tarjeta} divide-y divide-linea overflow-hidden`}>
              {otras.map((c) => (
                <li key={c.id} className="flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-bruma/50 sm:px-5">
                  <Inicial c={c} />
                  <div className="min-w-0 flex-1"><p className="font-bold leading-snug text-marino wrap-anywhere">{c.usuario}</p><p className="text-base text-gris">{ultimoAcceso(c)}</p></div>
                  <div className="flex">
                    <button type="button" className={icono} aria-label={t("Cambiar la contraseña de «{0}»", c.usuario)} title={t("Cambiar contraseña")} onClick={() => abrir({ tipo: "contrasena", cuenta: c })}><KeyRound className="size-5" /></button>
                    <button type="button" className={`${icono} hover:bg-red-50 hover:text-red-700`} aria-label={t("Eliminar «{0}»", c.usuario)} title={t("Eliminar")} onClick={() => abrir({ tipo: "eliminar", cuenta: c })}><Trash2 className="size-5" /></button>
                  </div>
                </li>
              ))}
            </ul>
          ) : <p className={`${tarjeta} px-6 py-8 text-gris`}>{t("Solo tú tienes acceso. Crea al menos otra cuenta: si olvidas tu contraseña, esa persona podrá cambiártela.")}</p>}
        </>
      )}
      {accion && (
        <Dialogo cerrar={cerrar} titulo={entrega ? (entrega.nueva ? t("Cuenta creada") : t("Contraseña cambiada")) : accion.tipo === "crear" ? t("Nueva cuenta") : accion.tipo === "eliminar" ? t("¿Eliminar esta cuenta?") : t("Cambiar contraseña")}>
          {entrega ? <DatosEntrega entrega={entrega} cerrar={cerrar} />
            : accion.tipo === "eliminar" ? <Eliminar cuenta={accion.cuenta} cerrar={cerrar} listo={async () => { await actualizar(); cerrar(); setAviso(t("Cuenta «{0}» eliminada.", accion.cuenta.usuario)); }} />
            : <FormularioCuenta cuenta={accion.tipo === "contrasena" ? accion.cuenta : undefined} cerrar={cerrar} listo={async (e) => {
                await actualizar();
                if (accion.tipo === "contrasena" && accion.cuenta.propia) { cerrar(); setAviso(t("Tu contraseña se cambió. Las demás sesiones abiertas con tu cuenta se cerraron.")); }
                else setEntrega(e);
              }} />}
        </Dialogo>
      )}
    </>
  );
}
