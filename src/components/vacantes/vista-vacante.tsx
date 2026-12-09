"use client";
import { useEffect } from "react";
import { registrarEvento } from "@/lib/analitica-cliente";

/** Registra una vista de la vacante (una vez por carga). */
export function VistaVacante({ id, titulo }: { id: string; titulo: string }) {
  useEffect(() => {
    const clave = `mcg_vista_${id}`;
    if (sessionStorage.getItem(clave)) return;
    sessionStorage.setItem(clave, "1");
    registrarEvento("vista_vacante", id, titulo);
  }, [id, titulo]);
  return null;
}
