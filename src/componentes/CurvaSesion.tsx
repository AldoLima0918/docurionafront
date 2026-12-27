import { useLayoutEffect, useRef } from "react";
import { ANCHO, CADERA, Corredor, posar } from "./Corredor";
import { t } from "@/lib/idioma";

/** Perfil de una sesión de ejercicio: calentamiento, intervalos y vuelta a la calma. x e y van de 0 a 1. */
const PICOS = [0.32, 0.45, 0.58, 0.71];
const suave = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
function altura(x: number) {
  const base = 0.14 + 0.32 * suave(0.02, 0.24, x) - 0.34 * suave(0.76, 0.98, x);
  const intervalos = PICOS.reduce((s, p) => s + suave(p - 0.062, p - 0.004, x) * (1 - suave(p + 0.004, p + 0.062, x)), 0);
  return base + 0.38 * intervalos;
}

const FASES = [
  { x: 0.13, texto: t("Calentamiento") },
  { x: 0.515, texto: t("Intervalos") },
  { x: 0.88, texto: t("Vuelta a la calma") },
];

const N = 240;
const puntos = Array.from({ length: N + 1 }, (_, i) => [(i / N) * 1000, 100 - altura(i / N) * 100] as const);
const linea = puntos.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(2)}`).join("");

/** Borde inferior de los encabezados internos: la misma curva, más baja. */
export function BordeCurva() {
  return <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true" className="relative -mb-px block h-10 w-full sm:h-14"><path d={`${linea}L1000 101L0 101Z`} fill="#fff" /></svg>;
}

const PASOS_POR_SEGUNDO = 2.6;
/** Ciclos finales en los que baja el ritmo hasta detenerse. */
const FRENADA = 1.3;

/** La persona del logotipo trota por la curva hasta el borde derecho. Vuelve a salir cada vez que la portada reaparece. */
export function CurvaSesion() {
  const caja = useRef<HTMLDivElement>(null);
  const corredor = useRef<SVGSVGElement>(null);
  useLayoutEffect(() => {
    const el = caja.current!, svg = corredor.current!;
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const enFoto = window.matchMedia("(min-width: 1024px)");
    let cuadro = 0, inicio = 0, llego = quieto;
    const pintar = (segundos: number) => {
      const { clientWidth: ancho, clientHeight: alto } = el;
      const escala = svg.clientWidth / ANCHO;
      const ciclo = svg.clientWidth * 1.15;
      const salida = ancho * 0.04, meta = ancho - 235 * escala - 6;
      const velocidad = (ciclo * PASOS_POR_SEGUNDO) / 2;
      const crucero = meta - salida - FRENADA * ciclo;
      const tCrucero = crucero / velocidad, tFrenada = (2 * FRENADA * ciclo) / velocidad;
      const u = llego ? 1 : Math.min(1, Math.max(0, (segundos - tCrucero) / tFrenada));
      const avance = u ? crucero + FRENADA * ciclo * (2 * u - u * u) : velocidad * segundos;
      const apoyos = posar(svg, avance / ciclo, 1 - suave(0.3, 1, u));
      const x = salida + avance;
      // La cadera va a la altura en que el pie más bajo toca la curva.
      const y = Math.min(...apoyos.map(([px, py]) => alto * (1 - altura(Math.min(1, Math.max(0, (x + px * escala) / ancho)))) - py * escala));
      svg.style.transform = `translate(${(x - CADERA.x * escala).toFixed(1)}px, ${(y - CADERA.y * escala).toFixed(1)}px)`;
      // Sobre la foto, que es clara, la figura pasa a azul.
      svg.dataset.tono = enFoto.matches && x > ancho * 0.56 ? "oscuro" : "claro";
      svg.dataset.ritmo = u > 0.5 ? "calma" : "trote";
      if (u === 1) llego = true;
    };
    const seguir = (ahora: number) => {
      inicio ||= ahora;
      pintar((ahora - inicio) / 1000);
      cuadro = llego ? 0 : requestAnimationFrame(seguir);
    };
    pintar(0);
    const vista = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(cuadro);
      if (!e.isIntersecting || quieto) return;
      inicio = 0;
      llego = false;
      cuadro = requestAnimationFrame(seguir);
    });
    vista.observe(el);
    const medida = new ResizeObserver(() => { if (llego) pintar(0); });
    medida.observe(el);
    return () => { cancelAnimationFrame(cuadro); vista.disconnect(); medida.disconnect(); };
  }, []);
  return (
    <div ref={caja} className="relative -mb-px h-36 sm:h-44 lg:h-52" aria-hidden="true">
      <svg viewBox="0 0 1000 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <path d={`${linea}L1000 101L0 101Z`} fill="#fff" />
      </svg>
      {FASES.map((f) => <span key={f.texto} className="absolute bottom-2 hidden -translate-x-1/2 text-gris sm:block" style={{ left: `${f.x * 100}%` }}>{f.texto}</span>)}
      <Corredor ref={corredor} className="absolute left-0 top-0 w-16 sm:w-24 lg:w-32" />
    </div>
  );
}
