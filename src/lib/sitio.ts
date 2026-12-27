import { useQuery } from "@tanstack/react-query";
import { SITIO_INICIAL, type Sitio } from "@/config/consejo";
import { publica } from "./api";

export const consultaSitio = { queryKey: ["sitio"], queryFn: publica.sitio };

/** Textos del sitio. La estructura espera a que lleguen; si el servidor falla, se usan los originales. */
export function useSitio(): Sitio {
  const { data } = useQuery(consultaSitio);
  return { ...SITIO_INICIAL, ...data };
}
