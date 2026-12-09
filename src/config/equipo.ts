/**
 * Equipo de Maslow con acceso al portal.
 * Las cuentas se crean con:  npm run equipo:crear
 *
 * Los correos que aún no se conocen se leen de variables de entorno para no
 * publicarlos en el repositorio. Mientras falten, la persona queda PENDIENTE.
 */
export type MiembroEquipo = {
  clave: string;
  nombre: string;
  apellidos: string;
  titulo?: string;
  puesto: string;
  rol: "admin" | "reclutador";
  correo: string | null;
  whatsapp: string | null;
};

export const equipo: MiembroEquipo[] = [
  {
    clave: "javier",
    nombre: "Javier",
    apellidos: "López",
    puesto: "Director General",
    rol: "admin",
    correo: process.env.EQUIPO_CORREO_JAVIER || null, // [PENDIENTE]
    whatsapp: null,
  },
  {
    clave: "daniel",
    nombre: "Daniel",
    apellidos: "",
    puesto: "Marketing digital",
    rol: "admin",
    correo: process.env.EQUIPO_CORREO_DANIEL || null, // [PENDIENTE]
    whatsapp: null,
  },
  {
    clave: "georgina",
    nombre: "Georgina",
    apellidos: "Flores",
    titulo: "Lic.",
    puesto: "Reclutadora",
    rol: "reclutador",
    correo: "georgina.flores@maslowcg.com",
    whatsapp: "8137059585",
  },
  {
    clave: "lizbeth",
    nombre: "Lizbeth",
    apellidos: "Martínez",
    puesto: "Reclutadora",
    rol: "reclutador",
    correo: "lizbeth@maslowcg.com",
    whatsapp: "8117419284",
  },
];

/** Contacto de reclutamiento cuando una vacante no tiene reclutadora asignada. */
export const contactoReclutamiento = {
  nombre: "Reclutamiento Maslow",
  whatsapp: "8137059585",
  correo: "georgina.flores@maslowcg.com",
};
