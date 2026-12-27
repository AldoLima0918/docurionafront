import { useEffect, useRef, useState } from "react";
import { ANCHO, CADERA, Corredor, posar } from "./Corredor";
import { t } from "@/lib/idioma";

/** Textos y tiempos: guía mexicana 2025, componentes esenciales AHA/AACVPR 2024 y Consenso Sudamericano 2013. */
const ETAPAS = [
  { nombre: t("Llegada"), tiempo: t("Antes de empezar"), texto: t("El equipo te recibe, te pregunta cómo te sientes y revisa tu presión y tu pulso.") },
  { nombre: t("Calentamiento"), tiempo: t("De 5 a 15 minutos"), texto: t("Movimientos suaves que aumentan de a poco. Tus músculos y tu corazón se preparan.") },
  { nombre: t("Ejercicio"), tiempo: t("De 20 a 40 minutos"), texto: t("Caminas, pedaleas o trotas a un ritmo moderado. Te esfuerzas, pero todavía puedes conversar.") },
  { nombre: t("Fuerza"), tiempo: t("De 1 a 3 series"), texto: t("Pesas livianas o bandas elásticas, de 10 a 15 repeticiones, para ganar fuerza en los músculos.") },
  { nombre: t("Vuelta a la calma"), tiempo: t("De 5 a 10 minutos"), texto: t("Bajas el ritmo poco a poco. El equipo comprueba que tu pulso y tu presión se recuperen.") },
];

const REPOSO = 70;
/** Pulso de ejemplo de un adulto sano: reposo más una parte de la reserva, con el máximo estimado por 208 − 0,7 × edad. */
const pulso = (edad: number, esfuerzo: number) => REPOSO + esfuerzo * (208 - 0.7 * edad - REPOSO);

/** Curvas a lo largo de la sesión: [avance de 0 a 5, valor]. El ejercicio moderado ocupa del 40 al 59 % de la reserva. */
type Curva = readonly (readonly [number, number])[];
const ESFUERZO: Curva = [[0, 0], [0.9, 0.02], [1.9, 0.3], [2.4, 0.5], [2.9, 0.54], [3.4, 0.36], [3.9, 0.34], [4.8, 0.06]];
const ENERGIA: Curva = [[0.85, 0], [1.15, 0.38], [1.85, 0.5], [2.15, 1], [2.85, 1], [3.1, 0], [3.9, 0], [4.1, 0.4], [4.45, 0.35], [4.8, 0]];
const CADENCIA: Curva = [[0.85, 0.7], [1.85, 0.95], [2.15, 1.3], [2.85, 1.3], [4.1, 0.9], [4.8, 0.6]];
const PESAS: Curva = [[3.05, 0], [3.25, 1], [3.8, 1], [3.95, 0]];
function valor(curva: Curva, x: number) {
  const i = curva.findIndex(([a]) => a > x);
  if (i === 0) return curva[0][1];
  if (i < 0) return curva[curva.length - 1][1];
  const [a, va] = curva[i - 1], [b, vb] = curva[i];
  const t = (x - a) / (b - a);
  return va + (vb - va) * t * t * (3 - 2 * t);
}

const bulto = (t: number, centro: number, ancho: number) => Math.exp(-(((t - centro) / ancho) ** 2));
/** Forma de un latido en el electrocardiograma; t son los segundos desde que empezó. */
const trazo = (t: number, periodo: number) =>
  0.13 * bulto(t, 0.08, 0.03) - 0.12 * bulto(t, 0.165, 0.012) + bulto(t, 0.195, 0.014) - 0.24 * bulto(t, 0.23, 0.014) + 0.24 * bulto(t, 0.23 + 0.24 * Math.sqrt(periodo), 0.05);

const MUESTRAS = 2800;
/** Píxeles entre muestras y velocidad del trazo en píxeles por segundo. */
const PASO = 1, VELOCIDAD = 190;

/** Al bajar por la página, la persona del logotipo recorre una sesión y deja su electrocardiograma como huella. */
export function SesionViva() {
  const seccion = useRef<HTMLElement>(null);
  const escena = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const corredor = useRef<SVGSVGElement>(null);
  const cifra = useRef<HTMLSpanElement>(null);
  const barras = useRef<HTMLOListElement>(null);
  const edadActual = useRef(60);
  const repintar = useRef<() => void>(() => {});
  const [edad, setEdad] = useState(60);
  const [etapa, setEtapa] = useState(0);

  useEffect(() => {
    const sec = seccion.current!, esc = escena.current!, svg = corredor.current!, tela = lienzo.current!;
    const ctx = tela.getContext("2d")!;
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)");
    const corazon = svg.querySelector<SVGPathElement>(".corredor-corazon")!;
    // Aquí el latido lo marca el trazo, no la animación de la portada.
    corazon.style.animation = "none";
    const historia = new Float32Array(MUESTRAS);
    let punta = 0, resto = 0, latido = 0, fase = 0.2, reloj = 0, avance = -1, ppm = REPOSO, antes = 0, cuadro = 0, visible = false;

    const latir = (segundos: number) => {
      for (resto += segundos; resto >= PASO / VELOCIDAD; resto -= PASO / VELOCIDAD) {
        const periodo = 60 / ppm;
        latido = (latido + PASO / VELOCIDAD) % periodo;
        punta = (punta + 1) % MUESTRAS;
        historia[punta] = trazo(latido, periodo);
      }
    };
    const leerAvance = () => {
      const recorrido = sec.offsetHeight - esc.offsetHeight;
      const arriba = parseFloat(getComputedStyle(esc).top) || 0;
      return 5 * Math.min(1, Math.max(0, (arriba - sec.getBoundingClientRect().top) / recorrido));
    };
    const pintar = (dt: number) => {
      const meta = leerAvance();
      const sinMovimiento = quieto.matches;
      const directo = sinMovimiento || avance < 0;
      avance = directo ? meta : avance + (meta - avance) * (1 - Math.exp(-dt / 0.2));
      const objetivo = pulso(edadActual.current, valor(ESFUERZO, avance));
      const primera = directo && !sinMovimiento;
      ppm = directo ? objetivo : ppm + (objetivo - ppm) * (1 - Math.exp(-dt / 0.45));
      if (sinMovimiento || primera) { resto = 0; latido = 0.6; latir((MUESTRAS * PASO) / VELOCIDAD); } else latir(dt);

      const energia = valor(ENERGIA, avance), pesas = valor(PESAS, avance);
      if (!sinMovimiento) { fase = (fase + valor(CADENCIA, avance) * dt * (energia > 0 ? 1 : 0)) % 1; reloj += dt; }
      const apoyos = posar(svg, fase, energia);
      svg.querySelectorAll<SVGGElement>("[data-pesa]").forEach((p) => { p.style.opacity = String(pesas); });
      if (pesas > 0) {
        for (const [lado, d] of [["cerca", 0], ["lejos", 0.5]] as const) {
          const subida = sinMovimiento ? 0.6 : 0.5 - 0.5 * Math.cos(2 * Math.PI * (reloj / 2.8 + d));
          svg.querySelector(`[data-p="brazo-${lado}"]`)!.setAttribute("transform", `rotate(${(8 * pesas).toFixed(1)})`);
          svg.querySelector(`[data-p="antebrazo-${lado}"]`)!.setAttribute("transform", `rotate(${(-14 - pesas * 112 * subida).toFixed(1)})`);
        }
      }
      if (!sinMovimiento) corazon.style.scale = (1 + 0.38 * bulto(latido, 0.21, 0.07) + 0.18 * bulto(latido, 0.4, 0.07)).toFixed(3);

      const { clientWidth: ancho, clientHeight: alto } = tela;
      const escala = svg.clientWidth / ANCHO;
      const x = ancho * (ancho < 768 ? 0.7 : 0.73), suelo = alto - (ancho < 768 || alto < 400 ? 34 : 64);
      const y = suelo - Math.max(...apoyos.map(([, py]) => py)) * escala;
      svg.style.transform = `translate(${(x - CADERA.x * escala).toFixed(1)}px, ${(y - CADERA.y * escala).toFixed(1)}px)`;

      const nitidez = Math.min(2, window.devicePixelRatio || 1);
      if (tela.width !== Math.round(ancho * nitidez) || tela.height !== Math.round(alto * nitidez)) { tela.width = Math.round(ancho * nitidez); tela.height = Math.round(alto * nitidez); }
      ctx.setTransform(nitidez, 0, 0, nitidez, 0, 0);
      ctx.clearRect(0, 0, ancho, alto);
      ctx.lineJoin = ctx.lineCap = "round";
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(255,255,255,.35)";
      const talon = x - (95 + 95 * energia) * escala, amplitud = Math.min(100, alto * (alto < 400 ? 0.07 : 0.13));
      ctx.beginPath(); ctx.moveTo(talon, suelo + 2); ctx.lineTo(ancho, suelo + 2); ctx.stroke();
      const desvanece = ctx.createLinearGradient(0, 0, talon, 0);
      desvanece.addColorStop(0, "rgba(255,122,140,0)"); desvanece.addColorStop(0.45, "rgba(255,122,140,1)");
      ctx.strokeStyle = desvanece;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(talon, suelo + 2);
      for (let i = 0; i < MUESTRAS; i++) {
        const px = talon - i * PASO - resto * VELOCIDAD;
        if (px < -4) break;
        // El trazo nace plano bajo el talón y toma altura al alejarse.
        ctx.lineTo(px, suelo + 2 - historia[(punta - i + MUESTRAS) % MUESTRAS] * amplitud * Math.min(1, (i * PASO) / 28));
      }
      ctx.stroke();

      cifra.current!.textContent = String(Math.round(ppm));
      [...barras.current!.querySelectorAll<HTMLElement>("[data-barra]")].forEach((b, i) => { b.style.scale = `${Math.min(1, Math.max(0, avance - i))} 1`; });
      setEtapa(Math.min(4, Math.floor(avance + 0.001)));
    };
    const seguir = (ahora: number) => {
      pintar(Math.min(0.25, (ahora - (antes || ahora)) / 1000));
      antes = ahora;
      cuadro = visible && !quieto.matches ? requestAnimationFrame(seguir) : 0;
    };
    const arrancar = () => { cancelAnimationFrame(cuadro); antes = 0; if (visible) cuadro = requestAnimationFrame(seguir); };
    // Sin animaciones solo se redibuja al bajar, cambiar la edad o el tamaño.
    const suelto = () => { if (quieto.matches && visible) arrancar(); };
    repintar.current = suelto;
    const vista = new IntersectionObserver(([e]) => { visible = e.isIntersecting; arrancar(); });
    vista.observe(sec);
    const medida = new ResizeObserver(suelto);
    medida.observe(esc);
    window.addEventListener("scroll", suelto, { passive: true });
    quieto.addEventListener("change", arrancar);
    return () => { cancelAnimationFrame(cuadro); vista.disconnect(); medida.disconnect(); window.removeEventListener("scroll", suelto); quieto.removeEventListener("change", arrancar); };
  }, []);

  const ir = (i: number) => {
    const sec = seccion.current!, esc = escena.current!;
    const inicio = window.scrollY + sec.getBoundingClientRect().top - parseFloat(getComputedStyle(esc).top);
    window.scrollTo({ top: inicio + ((i + 0.5) / 5) * (sec.offsetHeight - esc.offsetHeight) });
  };
  const e = ETAPAS[etapa];
  const enEjercicio = Math.round(pulso(edad, 0.5));

  return (
    <section ref={seccion} aria-labelledby="t-sesion" className="sobre-marino relative h-[430svh] bg-marino text-white">
      <div ref={escena} className="sticky top-20 h-[calc(100svh-5rem)] min-h-72 overflow-hidden">
        <canvas ref={lienzo} aria-hidden="true" className="absolute inset-0 size-full" />
        <div aria-hidden="true"><Corredor ref={corredor} pesas className="absolute left-0 top-0 w-[min(8.5rem,17svh)] md:w-[min(27rem,29vw,46svh)]" /></div>
        <div className="caja relative flex h-full flex-col pt-5 md:pt-8 lg:pt-10 bajo:pt-1">
          <h2 id="t-sesion" className="text-[clamp(1.45rem,3.6vw,3rem)] bajo:sr-only">{t("Vive una sesión de rehabilitación")}</h2>
          <ol ref={barras} className="mt-2 grid grid-cols-5 gap-1.5 md:mt-5 md:gap-3 bajo:mt-0">
            {ETAPAS.map((x, i) => (
              <li key={x.nombre}>
                <button type="button" onClick={() => ir(i)} aria-current={i === etapa ? "step" : undefined} className="group flex min-h-11 w-full flex-col justify-center gap-2 text-left">
                  <span className="block h-1.5 w-full overflow-hidden rounded-full bg-white/25 transition-colors group-hover:bg-white/40"><span data-barra className="block h-full origin-left rounded-full bg-white" style={{ scale: "0 1" }} /></span>
                  <span className={`text-base font-medium leading-tight max-md:sr-only ${i === etapa ? "text-white" : "text-celeste"}`}>{x.nombre}<span className="sr-only">. {x.tiempo}. {x.texto}</span></span>
                </button>
              </li>
            ))}
          </ol>
          <div className="mt-1 max-w-xl md:mt-[min(2.5rem,4svh)] md:w-[58%] bajo:mt-1 bajo:w-[58%]">
            <div key={etapa} aria-hidden="true" className="entra-etapa min-h-40 bajo:min-h-22">
              <p className="text-celeste bajo:hidden">{e.tiempo}</p>
              <p className="mt-0.5 font-titulo text-[clamp(1.9rem,4.4vw,3.75rem)] font-semibold leading-none bajo:text-3xl">{e.nombre}</p>
              <p className="mt-2.5 max-w-lg leading-snug md:text-[1.375rem] bajo:mt-1 bajo:text-lg bajo:leading-tight">{e.texto}</p>
            </div>
            <div className="mt-1 flex items-center gap-x-4 md:mt-4 md:gap-x-8 bajo:mt-0">
              <p aria-hidden="true" className="flex min-w-38 items-end gap-2.5 md:min-w-64"><span ref={cifra} className="font-titulo text-[clamp(3.5rem,min(8vw,13svh),7rem)] font-semibold leading-[.85] tabular-nums lining-nums">70</span><span className="w-20 pb-1 text-base leading-tight text-celeste">{t("latidos por minuto")}</span></p>
              <label className="block min-w-0 max-w-60 flex-1 md:min-w-36">
                <span className="flex justify-between font-medium"><span>{t("Edad")}</span><span>{t("{0} años", edad)}</span></span>
                <input type="range" min={20} max={85} value={edad} aria-valuetext={t("{0} años. Pulso de ejemplo: {1} en reposo y {2} en el ejercicio", edad, REPOSO, enEjercicio)} className="block h-11 w-full cursor-pointer accent-white"
                  onChange={(ev) => { const n = Number(ev.target.value); edadActual.current = n; setEdad(n); repintar.current(); }} />
              </label>
            </div>
            <p className="mt-1 max-w-md text-base leading-snug text-celeste md:mt-3 bajo:mt-0 bajo:w-max bajo:max-w-none bajo:text-sm">{t("Ejemplo de una persona sana, no tu meta. La tuya la define tu equipo de salud según tu caso.")}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
