import type { CSSProperties, Ref } from "react";

/** Medidas de la figura, en unidades de su viewBox (787 × 900). La cadera es el punto de referencia. */
export const ANCHO = 787;
export const CADERA = { x: 385, y: 560 };
const MUSLO = 185, PIERNA = 180;
/** Talón y punta, vistos desde el tobillo. */
const SUELA = [[-28, 42], [66, 42]] as const;

/** Un ciclo de trote: [momento, cadera, rodilla, tobillo] en grados. El pie se apoya en 0 y despega en 0.4. */
const CICLO = [[0, 34, 10, 8], [0.2, 4, 26, 14], [0.4, -34, 12, -30], [0.55, -20, 70, -24], [0.72, 22, 100, -8], [0.87, 52, 62, 4]] as const;
const DE_PIE = [0, 4, 4] as const;

/** Interpolación suave y cíclica entre las posturas. */
function pierna(fase: number, energia: number) {
  const f = ((fase % 1) + 1) % 1;
  const n = CICLO.length;
  let i = n - 1;
  while (CICLO[i][0] > f) i--;
  const fin = i + 1 < n ? CICLO[i + 1][0] : 1;
  const t = (f - CICLO[i][0]) / (fin - CICLO[i][0]);
  const angulo = (k: 1 | 2 | 3) => {
    const [a, b, c, d] = [-1, 0, 1, 2].map((j) => CICLO[(i + j + n) % n][k]);
    const v = b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
    return DE_PIE[k - 1] + (v - DE_PIE[k - 1]) * energia;
  };
  return { cadera: angulo(1), rodilla: angulo(2), tobillo: angulo(3) };
}

/** Mueve la figura a un momento del trote y devuelve los puntos de las suelas respecto a la cadera. */
export function posar(svg: SVGSVGElement, fase: number, energia: number) {
  const girar = (parte: string, grados: number) => svg.querySelector(`[data-p="${parte}"]`)!.setAttribute("transform", `rotate(${grados.toFixed(2)})`);
  const apoyos: [number, number][] = [];
  for (const [lado, desfase] of [["cerca", 0], ["lejos", 0.5]] as const) {
    const p = pierna(fase + desfase, energia);
    // Al detenerse, los pies quedan un poco separados.
    p.cadera += (1 - energia) * (desfase ? 11 : -7);
    girar(`muslo-${lado}`, -p.cadera);
    girar(`pierna-${lado}`, p.rodilla);
    girar(`pie-${lado}`, -p.tobillo);
    // El brazo va al revés que la pierna del mismo lado.
    const vaiven = Math.cos(2 * Math.PI * (fase + desfase - 0.9));
    girar(`brazo-${lado}`, energia * (14 + 44 * vaiven));
    girar(`antebrazo-${lado}`, -(14 + energia * (72 - 6 * vaiven)));
    const g1 = (-p.cadera * Math.PI) / 180, g2 = g1 + (p.rodilla * Math.PI) / 180, g3 = g2 - (p.tobillo * Math.PI) / 180;
    const x = -MUSLO * Math.sin(g1) - PIERNA * Math.sin(g2), y = MUSLO * Math.cos(g1) + PIERNA * Math.cos(g2);
    for (const [a, b] of SUELA) apoyos.push([x + a * Math.cos(g3) - b * Math.sin(g3), y + a * Math.sin(g3) + b * Math.cos(g3)]);
  }
  svg.querySelector('[data-p="tronco"]')!.setAttribute("transform", `rotate(${(12 * energia - 8).toFixed(2)} ${CADERA.x} ${CADERA.y})`);
  return apoyos;
}

function Pierna({ lado }: { lado: "cerca" | "lejos" }) {
  return (
    <g transform={`translate(${CADERA.x} ${CADERA.y})`}>
      <g data-p={`muslo-${lado}`}>
        <path d="M-70 0C-70-58 70-58 70 0C68 75 48 135 43 185A43 43 0 0 1-43 185C-48 135-68 75-70 0Z" />
        <g transform={`translate(0 ${MUSLO})`}><g data-p={`pierna-${lado}`}>
          <path d="M-43 0A43 43 0 0 1 43 0C41 60 29 120 25 180A25 25 0 0 1-25 180C-33 120-48 70-43 0Z" />
          <g transform={`translate(0 ${PIERNA})`}><g data-p={`pie-${lado}`}><path d="M-28-6C-36 16-38 42-20 42H60C80 42 78 25 62 20L28-6Z" /></g></g>
        </g></g>
      </g>
    </g>
  );
}

function Brazo({ lado, pesas }: { lado: "cerca" | "lejos"; pesas?: boolean }) {
  return (
    <g transform="translate(425 212)">
      <g data-p={`brazo-${lado}`}>
        <path d="M-46 0A46 46 0 0 1 46 0C44 60 34 105 31 150A31 31 0 0 1-31 150C-35 105-46 60-46 0Z" />
        <g transform="translate(0 150)"><g data-p={`antebrazo-${lado}`}>
          <path d="M-31 0A31 31 0 0 1 31 0C30 50 22 90 19 140H-19C-22 90-31 50-31 0Z" />
          <ellipse cy="155" rx="29" ry="35" />
          {pesas && <g data-pesa className="corredor-pesa" transform="translate(0 160)" opacity="0"><path d="M-75-9H75V9H-75Z" /><rect x="-98" y="-46" width="40" height="92" rx="12" /><rect x="58" y="-46" width="40" height="92" rx="12" /></g>}
        </g></g>
      </g>
    </g>
  );
}

const BURBUJAS = [[190, 230, 33], [118, 355, 76], [300, 365, 55], [35, 468, 33], [180, 495, 45], [73, 588, 61], [220, 615, 34], [140, 700, 40], [250, 770, 33]];

/** La persona del logotipo, con piernas y brazos articulados y el corazón latiendo. */
export function Corredor({ ref, className, style, pesas }: { ref: Ref<SVGSVGElement>; className: string; /** Agrega mancuernas ocultas en las manos. */ pesas?: boolean; style?: CSSProperties }) {
  return (
    <svg ref={ref} viewBox={`0 0 ${ANCHO} 900`} className={`corredor overflow-visible ${className}`} style={style} fill="currentColor">
      <g opacity=".28">{BURBUJAS.map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />)}</g>
      <g className="corredor-lejos"><Pierna lado="lejos" /></g>
      <g data-p="tronco">
        <g className="corredor-lejos"><Brazo lado="lejos" pesas={pesas} /></g>
        <path d="M520 3C575 8 606 22 605 50C608 110 596 176 555 178C540 178 530 172 526 168L520 193C545 220 553 250 546 290C538 345 498 400 480 450C478 490 484 520 482 560C478 600 430 618 385 618C335 618 292 600 292 550C288 460 318 380 352 270C362 235 366 165 425 166H452C472 164 478 150 481 133C468 120 461 105 461 85C460 40 480 3 520 3Z" />
        <Brazo lado="cerca" pesas={pesas} />
        <g transform="translate(470 285)"><path className="corredor-corazon" d="M0 52C-32 26-56 4-56-22C-56-44-40-56-25-56C-13-56-4-49 0-39C4-49 13-56 25-56C40-56 56-44 56-22C56 4 32 26 0 52Z" /></g>
      </g>
      <Pierna lado="cerca" />
    </svg>
  );
}
