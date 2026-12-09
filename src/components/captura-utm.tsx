"use client";
import { useEffect } from "react";
import { capturarUtm } from "@/lib/analitica-cliente";

/** Guarda la fuente de tráfico (UTM o referente) de la primera página visitada. */
export function CapturaUtm() {
  useEffect(() => { capturarUtm(); }, []);
  return null;
}
