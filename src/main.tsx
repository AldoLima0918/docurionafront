import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { agregarTextos, idioma, local, recuperarIdioma, t } from "@/lib/idioma";
import "./index.css";

async function iniciar() {
  if (recuperarIdioma()) return;
  if (idioma === "en") agregarTextos((await import("@/idiomas/en")).default);
  if (idioma === "pt") agregarTextos((await import("@/idiomas/pt")).default);
  document.documentElement.lang = local;
  document.querySelector('meta[name="description"]')?.setAttribute("content", t("Formación, editoriales y webinars del Consejo de Rehabilitación Cardíaca de la Sociedad Interamericana de Cardiología."));
  // Los textos fijos se traducen al cargar cada módulo, así que la aplicación llega después del idioma.
  const { default: App } = await import("./App");
  createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>);
}
void iniciar();
