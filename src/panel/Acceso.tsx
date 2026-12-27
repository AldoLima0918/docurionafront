import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { Titulo } from "@/componentes/comunes";
import { sesion } from "@/lib/api";
import { Aviso, entrada } from "./ui";

export function Acceso({ caducada, entrar }: { caducada: boolean; entrar: () => void }) {
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [visible, setVisible] = useState(false);
  const enviar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setEnviando(true);
    setError("");
    try { await sesion.iniciar(String(f.get("usuario")), String(f.get("contrasena"))); entrar(); }
    catch (err) { setError((err as Error).message); setEnviando(false); }
  };
  return (
    <main className="grid min-h-dvh bg-white lg:grid-cols-2">
      <Titulo>Panel</Titulo>
      <img src="/images/panel.webp" alt="" className="hidden size-full max-h-dvh object-cover lg:block" />
      <div className="flex items-center justify-center p-6">
        <form onSubmit={enviar} className="w-full max-w-sm">
          <img src="/images/logo-consejo.webp" alt="Consejo de Rehabilitación Cardíaca" className="h-20 w-auto" />
          <h1 className="titulo-2 mt-9 text-marino">Iniciar sesión</h1>
          <p className="mt-2 text-gris">Panel de administración del sitio.</p>
          <div className="mt-7 space-y-5">
            {caducada && !error && <p role="status" className="rounded-xl bg-bruma px-4 py-3">Tu sesión terminó. Vuelve a ingresar.</p>}
            <label className="block font-bold">Usuario<input name="usuario" required autoComplete="username" className={`${entrada} mt-1.5`} /></label>
            <div>
              <label htmlFor="contrasena" className="block font-bold">Contraseña</label>
              <div className="relative mt-1.5">
                <input id="contrasena" name="contrasena" type={visible ? "text" : "password"} required autoComplete="current-password" className={`${entrada} pr-13`} />
                <button type="button" aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"} onClick={() => setVisible(!visible)} className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-xl text-gris hover:text-marino">{visible ? <EyeOff className="size-5" /> : <Eye className="size-5" />}</button>
              </div>
            </div>
            {error && <Aviso tipo="mal">{error}</Aviso>}
            <button className="boton boton-siac w-full" disabled={enviando}>{enviando ? "Ingresando…" : "Ingresar"}</button>
          </div>
          <Link to="/" className="mt-6 inline-flex min-h-11 items-center gap-2 font-bold text-marino hover:underline"><ArrowLeft className="size-5" aria-hidden="true" />Volver al sitio</Link>
        </form>
      </div>
    </main>
  );
}
