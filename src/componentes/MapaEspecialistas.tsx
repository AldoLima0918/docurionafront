import { useLayoutEffect, useRef, useState } from "react";
import { MAPA, PAISES_MAPA } from "@/config/mapa";
import { bandera, codigoPais, nombrePais } from "@/config/paises";
import { urlArchivo, type Miembro } from "@/lib/api";
import { iniciales } from "@/lib/formato";
import { t } from "@/lib/idioma";

type Grupo = { clave: string; pais: string; miembros: Miembro[]; punto: [number, number] | null };

/** Reúne a las personas por país. «EE. UU.» y «Estados Unidos» cuentan como el mismo. */
export function agruparPorPais(miembros: Miembro[]): Grupo[] {
  const grupos = new Map<string, Grupo>();
  for (const m of miembros) {
    const codigo = codigoPais(m.pais);
    const clave = codigo ?? m.pais.trim().toLowerCase();
    const g = grupos.get(clave) ?? { clave, pais: m.pais, miembros: [], punto: PAISES_MAPA.find((p) => p.codigo === codigo)?.punto ?? null };
    g.miembros.push(m);
    grupos.set(clave, g);
  }
  return [...grupos.values()];
}

function Ficha({ g, alSur, activo, activar }: { g: Grupo; alSur: boolean; activo: boolean; activar: (clave: string | null) => void }) {
  const imagen = bandera(g.pais);
  return (
    <li data-pais={g.clave} onPointerEnter={() => activar(g.clave)} onPointerLeave={() => activar(null)}
      className={`rounded-xl border px-3.5 py-2.5 transition-colors ${alSur ? "lg:mt-auto" : ""} ${activo ? "border-white bg-white/20" : "border-white/20 bg-white/8"}`}>
      <h3 className="flex items-center gap-2 text-lg">{imagen && <img src={imagen} alt="" width={96} height={64} className="h-4 w-6 rounded-[3px] object-cover" />}{nombrePais(g.pais)}</h3>
      <ul className="mt-1.5 space-y-1.5">
        {g.miembros.map((m) => (
          <li key={m.id} className="flex items-center gap-2.5 text-base">
            {m.id_imagen ? <img src={urlArchivo(m.id_imagen)} alt="" loading="lazy" className="size-9 shrink-0 rounded-full object-cover" />
              : <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-white/15 font-titulo text-sm font-semibold">{iniciales(m.nombre)}</span>}
            <span className="leading-tight"><span className="block font-bold">{m.nombre}</span>{m.directiva && <span className="text-celeste">{m.cargo}</span>}</span>
          </li>
        ))}
      </ul>
    </li>
  );
}

/** Mapa de América con cada especialista unido a su país. Se arma solo con lo que hay en el directorio. */
export function MapaEspecialistas({ miembros }: { miembros: Miembro[] }) {
  const caja = useRef<HTMLDivElement>(null);
  const mapa = useRef<SVGSVGElement>(null);
  const [activo, setActivo] = useState<string | null>(null);
  const [lineas, setLineas] = useState<{ clave: string; d: string }[]>([]);
  const grupos = agruparPorPais(miembros);
  const enMapa = grupos.filter((g) => g.punto).sort((a, b) => a.punto![0] - b.punto![0]);
  const fuera = grupos.filter((g) => !g.punto);
  // La mitad más occidental va a la izquierda; en cada lado, de norte a sur.
  const mitad = Math.ceil(enMapa.length / 2);
  const deNorteASur = (l: Grupo[]) => l.sort((a, b) => a.punto![1] - b.punto![1]);
  const lados = [deNorteASur(enMapa.slice(0, mitad)), deNorteASur(enMapa.slice(mitad))];

  useLayoutEffect(() => {
    const el = caja.current!;
    const medir = () => {
      const base = el.getBoundingClientRect(), m = mapa.current!.getBoundingClientRect();
      setLineas([...el.querySelectorAll<HTMLElement>("[data-pais]")].flatMap((ficha) => {
        const punto = PAISES_MAPA.find((p) => p.codigo === ficha.dataset.pais)?.punto;
        if (!punto) return [];
        const f = ficha.getBoundingClientRect();
        const x2 = m.left - base.left + (punto[0] / MAPA.ancho) * m.width, y2 = m.top - base.top + (punto[1] / MAPA.alto) * m.height;
        const izquierda = f.right - base.left <= x2;
        const x1 = (izquierda ? f.right : f.left) - base.left, y1 = f.top - base.top + f.height / 2;
        // La curva se resuelve junto a la ficha y entra recta al país, a su misma altura.
        const giro = x1 + (x2 - x1) * 0.4;
        return [{ clave: ficha.dataset.pais!, d: `M${x1} ${y1}C${(x1 + giro) / 2} ${y1} ${(x1 + giro) / 2} ${y2} ${giro} ${y2}L${x2} ${y2}` }];
      }));
    };
    medir();
    const observador = new ResizeObserver(medir);
    // También las fichas y el mapa: al cargar letras o fotos cambian de tamaño sin que cambie la caja.
    for (const x of [el, mapa.current!, ...el.querySelectorAll("[data-pais]")]) observador.observe(x);
    return () => observador.disconnect();
  }, [miembros]);

  const columna = "relative z-10 grid content-start gap-3 sm:grid-cols-2 lg:flex lg:flex-col lg:gap-2.5";
  // Las fichas del sur se apoyan abajo y las del norte arriba, para quedar a la altura de su país.
  const primeraDelSur = (l: Grupo[]) => l.find((g) => g.punto && g.punto[1] > MAPA.alto * 0.45);
  const pintar = (l: Grupo[]) => l.map((g) => <Ficha key={g.clave} g={g} alSur={g === primeraDelSur(l)} activo={activo === g.clave} activar={setActivo} />);
  return (
    <>
      <div ref={caja} className="relative mt-8 grid gap-3 lg:grid-cols-[16rem_minmax(0,25rem)_16rem] lg:justify-center lg:gap-10 xl:gap-16">
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 hidden size-full lg:block" fill="none">
          {/* El borde azul mantiene visible la línea sobre los países claros. */}
          {lineas.map((l) => (
            <g key={l.clave}>
              <path d={l.d} className="linea-mapa stroke-marino" strokeWidth={activo === l.clave ? 6 : 4.5} />
              <path d={l.d} className="linea-mapa stroke-white" strokeWidth={activo === l.clave ? 3 : 1.5} />
            </g>
          ))}
        </svg>
        <div className="relative mx-auto w-full max-w-72 max-lg:mb-5 lg:order-2 lg:max-w-none lg:self-center">
          <svg ref={mapa} viewBox={`0 0 ${MAPA.ancho} ${MAPA.alto}`} role="img" aria-label={t("Mapa de América con los países de los especialistas")} className="block w-full overflow-visible">
            {PAISES_MAPA.map((p) => {
              const g = enMapa.find((x) => x.clave === p.codigo);
              return <path key={p.codigo} d={p.d} strokeWidth="1" onPointerEnter={g && (() => setActivo(p.codigo))} onPointerLeave={g && (() => setActivo(null))}
                className={`stroke-marino transition-[fill] ${!g ? "fill-white/18" : activo === p.codigo ? "fill-white" : "fill-celeste"}`} />;
            })}
          </svg>
          {enMapa.map((g) => (
            <span key={g.clave} aria-hidden="true" className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2" style={{ left: `${(g.punto![0] / MAPA.ancho) * 100}%`, top: `${(g.punto![1] / MAPA.alto) * 100}%` }}>
              <img src={bandera(g.pais)!} alt="" className={`h-3 w-4.5 rounded-[2px] object-cover shadow ring-2 transition-transform lg:h-3.5 lg:w-5.25 ${activo === g.clave ? "scale-150 ring-siac" : "ring-white"}`} />
            </span>
          ))}
        </div>
        <ul className={`${columna} lg:order-1`}>{pintar(lados[0])}</ul>
        <ul className={`${columna} lg:order-3`}>{pintar(lados[1])}</ul>
      </div>
      {fuera.length > 0 && <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{pintar(fuera)}</ul>}
    </>
  );
}
