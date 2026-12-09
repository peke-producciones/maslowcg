/**
 * Contenido institucional del sitio.
 * Los textos marcados como "editables" pueden sobrescribirse desde /portal/contenido.
 * Tono: formal/corporativo ("usted") para empresas; cercano y profesional para candidatos.
 */

export const empresa = {
  nombre: "Maslow Consulting Group",
  nombreCorto: "Maslow",
  lema: "Inmejorable servicio",
  direccion: {
    calle: "Belisario Domínguez 2470, Piso 4",
    colonia: "Col. Obispado",
    ciudad: "Monterrey",
    estado: "Nuevo León",
    cp: "64060",
    pais: "MX",
  },
  telefono: "8116423068", // [PENDIENTE: confirmar]
  correo: "info@maslowcg.com",
  mapa: "https://www.google.com/maps/search/?api=1&query=Belisario+Dom%C3%ADnguez+2470+Obispado+Monterrey",
  redes: {
    instagram: "https://www.instagram.com/maslowcg/",
    tiktok: "https://www.tiktok.com/@maslow.consulting",
    facebook: "https://www.facebook.com/maslowconsulting/",
    linkedin: "https://www.linkedin.com/company/40672260/",
  },
};

export const valores = [
  { nombre: "Respeto", texto: "Tratamos a cada persona —candidatos, clientes y colaboradores— con dignidad, escucha y cortesía en cada interacción." },
  { nombre: "Equidad", texto: "Ofrecemos oportunidades sin distinción de género, edad, origen, religión o discapacidad, con procesos claros e imparciales." },
  { nombre: "Confiabilidad", texto: "Cumplimos lo que prometemos: tiempos, confidencialidad y calidad en cada proceso que gestionamos." },
];

export const pilares = [
  { titulo: "Aliados estratégicos a largo plazo", texto: "Brindamos atención especializada e implementamos estrategias de servicio que nos permiten convertirnos en aliados de largo plazo de nuestros clientes." },
  { titulo: "Excelencia y vanguardia", texto: "Recabamos la retroalimentación de nuestros clientes y evaluamos el mercado de forma continua para perfeccionar nuestra propuesta de valor." },
  { titulo: "Servicio posventa", texto: "Mediante nuestro programa interno Customer Success Program, damos seguimiento puntual para asegurar la satisfacción de cada cliente." },
  { titulo: "Costos eficientes y efectivos", texto: "Nuestras soluciones optimizan los recursos de su organización y cumplen con los tiempos y la calidad esperados." },
  { titulo: "Bienestar de nuestro personal", texto: "El bienestar de nuestro equipo es el cimiento de Maslow: capacitamos, desarrollamos y hacemos crecer a quienes forman parte de la firma." },
  { titulo: "Inclusión y responsabilidad social", texto: "Fomentamos un entorno libre de discriminación y destinamos recursos a proyectos sociales y ambientales en los que participamos activamente." },
];

export type Servicio = {
  slug: string;
  nombre: string;
  resumen: string;
  icono: "busqueda" | "practicantes" | "capacitacion" | "coaching";
  foto: string;
  fotoAlt: string;
  objetivo: string;
  descripcion: string[];
  beneficios: string[];
  catalogo?: { categoria: string; temas: string[] }[];
  pendiente?: string;
};

export const servicios: Servicio[] = [
  {
    slug: "reclutamiento",
    nombre: "Reclutamiento y selección",
    resumen: "Atracción, evaluación y selección de talento joven y profesional para su organización.",
    icono: "busqueda",
    foto: "/fotos/reclutamiento-entrevista.jpg",
    fotoAlt: "Joven profesionista durante una entrevista de trabajo en una oficina",
    objetivo: "Cubrir las posiciones de su organización con el talento adecuado, en el menor tiempo y con un proceso confiable.",
    descripcion: [
      "Gestionamos el proceso completo de atracción y selección: definición del perfil, publicación en nuestra bolsa de empleo y redes, filtrado, entrevistas por competencias y presentación de finalistas.",
      "Nuestra red con universidades y nuestra bolsa de candidatos nos permiten presentar perfiles de calidad para posiciones de practicantes, primer empleo y puestos operativos y administrativos.",
    ],
    beneficios: [
      "Perfiles evaluados por competencias y alineados a su cultura",
      "Confidencialidad: su empresa no se publica en las vacantes",
      "Seguimiento puntual y reportes del avance de cada proceso",
      "Garantía de reposición según el servicio contratado",
    ],
    pendiente: "Texto nuevo: validar con la Dirección antes de publicar.",
  },
  {
    slug: "administracion-de-practicantes",
    nombre: "Administración de practicantes",
    resumen: "Programas de prácticas profesionales y servicio social, desde la búsqueda hasta la administración.",
    icono: "practicantes",
    foto: "/fotos/practicantes-egresados.jpg",
    fotoAlt: "Grupo de jóvenes egresados universitarios en un campus de México",
    objetivo: "Ofrecer a su organización un programa integral de practicantes, fácil de operar y con cumplimiento total.",
    descripcion: [
      "Ofrecemos un servicio integral que va desde la búsqueda y selección hasta la administración y el desarrollo de los practicantes, de una manera fácil y efectiva.",
      "Nuestro programa TopBecarios es el vínculo entre instituciones educativas, estudiantes y empresas, con el fin de crear entornos retadores que generen experiencia profesional valiosa y faciliten una transición exitosa al mundo laboral.",
      "Funciona como semillero de talento y de las competencias que el entorno laboral actual demanda, potenciando la participación de la juventud en el desarrollo económico del país.",
    ],
    beneficios: [
      "Reclutamiento de estudiantes de las principales universidades",
      "Administración de apoyos económicos y seguro de accidentes",
      "Convenios con instituciones educativas y liberación de servicio social",
      "Su equipo se enfoca en temas estratégicos mientras nosotros administramos",
    ],
  },
  {
    slug: "capacitacion",
    nombre: "Capacitación",
    resumen: "Más de 30 cursos en competencias blandas y técnicas, impartidos por instructores certificados.",
    icono: "capacitacion",
    foto: "/fotos/capacitacion-equipo.jpg",
    fotoAlt: "Jóvenes colaboradores trabajando con computadoras portátiles durante una capacitación",
    objetivo: "Satisfacer las necesidades de capacitación y desarrollo de competencias de su organización para el logro de sus objetivos.",
    descripcion: [
      "Nuestro equipo está integrado por instructores, auditores y coaches certificados, con experiencia en distintas ramas de la industria y en procesos de desarrollo humano.",
      "Somos un socio estratégico en la gestión de cambios culturales y transformacionales, así como en la implementación de normas y metodologías para garantizar y mejorar sus procesos.",
    ],
    beneficios: [
      "Programas a la medida, presenciales o en línea",
      "Instructores certificados con experiencia en industria",
      "Diagnóstico de necesidades y medición de resultados",
    ],
    catalogo: [
      { categoria: "Desarrollo humano", temas: ["Liderazgo", "Trabajo en equipo", "Formación de instructores", "Negociación", "Administración del tiempo", "Comunicación", "Inteligencia emocional", "Servicio al cliente", "Lenguaje corporal", "Prevención y manejo del estrés"] },
      { categoria: "Industria y sistemas de gestión", temas: ["APQP", "IATF 16949:2016", "IMDS", "ISO 14001:2015", "ISO 19011", "ISO 9001:2015", "GMP", "PPAP", "8 Disciplinas (8D)"] },
      { categoria: "Productividad y mejora continua", temas: ["Lean Manufacturing", "DMAIC – Six Sigma", "Kaizen", "Core Tools", "DOE", "GD&T básico", "Minitab", "MSA – Análisis del sistema de medición", "SPC – Control estadístico de procesos", "5S", "Kanban", "Poka Yoke", "TPM", "7 herramientas de calidad"] },
      { categoria: "Microsoft Office", temas: ["Excel básico, intermedio y avanzado", "PowerPoint básico, intermedio y avanzado", "Word básico, intermedio y avanzado"] },
    ],
  },
  {
    slug: "coaching",
    nombre: "Coaching y consultoría",
    resumen: "Desarrollo de directivos y mandos medios, y alineación de procesos con los objetivos de su organización.",
    icono: "coaching",
    foto: "/fotos/coaching-consultoria.jpg",
    fotoAlt: "Profesionista revisando documentos frente a su computadora",
    objetivo: "Transformar su organización a través del desarrollo de directivos y mandos medios, expandiendo su potencial para obtener los resultados deseados.",
    descripcion: [
      "Optimizamos y alineamos procesos y procedimientos con los objetivos definidos por su organización, en clara relación con su cultura y aprovechando las oportunidades que surjan durante el proceso.",
    ],
    beneficios: [
      "Resolución de conflictos",
      "Mayor trabajo en equipo y empatía entre colaboradores",
      "Mayor productividad",
      "Transición hacia un liderazgo positivo",
      "Cambios significativos en la cultura organizacional",
    ],
    catalogo: [
      { categoria: "Coaching gerencial y directivo", temas: ["Coaching de lenguaje corporal", "Coaching con PNL", "Coaching de liderazgo", "Coaching grupal"] },
      { categoria: "Coaching con Design Thinking", temas: ["Coaching ontológico", "Mentoring", "Teambuilding"] },
    ],
  },
];

export const testimonios = [
  { cita: "Siempre contentos con los servicios brindados, desde capacitación hasta apoyo en sesiones estratégicas y coaching para nuestro equipo directivo. Alta responsabilidad y profesionalismo.", empresa: "Grupo Vigía", servicio: "Capacitación y coaching" },
  { cita: "Servicios muy profesionales y con una amplia gama de cursos que satisfacen todas nuestras necesidades.", empresa: "Grupo Motomex", servicio: "Capacitación" },
  { cita: "Contar con el servicio de becarios nos ha ayudado a enfocarnos en temas estratégicos y de crecimiento, generando una situación de ganar-ganar para los estudiantes y la empresa. El proceso de selección y administración ha sido muy sencillo y confiable.", empresa: "Cárnicos del Noreste", servicio: "Administración de practicantes" },
  { cita: "La calidad del servicio y el soporte en la administración de nuestros becarios ha sido excelente. Entrenaron a nuestro personal y siempre están disponibles para cualquier duda.", empresa: "ABTEC", servicio: "Administración de practicantes" },
  { cita: "Muy fácil trabajar con ellos: tienen una atención de primera, y los entrenadores están muy preparados y se nota que disfrutan lo que hacen.", empresa: "NR Grupo Constructor", servicio: "Capacitación" },
  { cita: "Nuestro servicio al cliente se ha fortalecido a raíz de los entrenamientos que nos han brindado. Los instructores son muy capaces y hacen las sesiones ágiles e interesantes.", empresa: "American Audio", servicio: "Capacitación" },
];

export const pasosCandidato = [
  { titulo: "Cree su cuenta", texto: "Regístrese con su correo en menos de un minuto y complete su perfil." },
  { titulo: "Suba su CV", texto: "Guarde su CV en PDF una sola vez y úselo en todas sus postulaciones." },
  { titulo: "Postúlese", texto: "Elija la vacante y envíe su postulación con un clic desde su celular." },
  { titulo: "Dé seguimiento", texto: "Consulte el estado de cada postulación y reciba alertas de vacantes nuevas." },
];

/** Textos editables desde el portal (clave → valor por defecto). */
export const textosEditables = {
  "inicio.titulo": { etiqueta: "Inicio · Título principal", valor: "Talento joven para organizaciones que crecen" },
  "inicio.subtitulo": { etiqueta: "Inicio · Subtítulo", valor: "Reclutamiento, programas de practicantes y servicio social, capacitación y coaching. Conectamos universidades, estudiantes y empresas desde Monterrey para todo México." },
  "inicio.cifra1.valor": { etiqueta: "Inicio · Cifra 1 (valor)", valor: "30+" },
  "inicio.cifra1.texto": { etiqueta: "Inicio · Cifra 1 (texto)", valor: "cursos en competencias blandas y técnicas" },
  "inicio.cifra2.valor": { etiqueta: "Inicio · Cifra 2 (valor)", valor: "1,000+" },
  "inicio.cifra2.texto": { etiqueta: "Inicio · Cifra 2 (texto)", valor: "candidatos en nuestra bolsa de talento" },
  "inicio.cifra3.valor": { etiqueta: "Inicio · Cifra 3 (valor)", valor: "2019" },
  "inicio.cifra3.texto": { etiqueta: "Inicio · Cifra 3 (texto)", valor: "vinculando universidades y empresas" },
  "nosotros.intro": { etiqueta: "Nosotros · Introducción", valor: "En Maslow entendemos que el desarrollo de las personas y la mejora de los procesos son una ventaja competitiva y una necesidad estratégica en el entorno empresarial actual." },
  "nosotros.p1": { etiqueta: "Nosotros · Párrafo 1", valor: "Desarrolle su negocio desarrollando a su gente. Permítanos ser socio estratégico de su organización y ayudarle a maximizar su recurso más importante: su personal." },
  "nosotros.p2": { etiqueta: "Nosotros · Párrafo 2", valor: "Ofrecemos un enfoque colaborativo: evaluamos junto con usted las necesidades de talento, capacitación y coaching para definir una estrategia efectiva y a la medida de sus resultados." },
  "nosotros.p3": { etiqueta: "Nosotros · Párrafo 3", valor: "Asimismo, somos el vínculo entre instituciones educativas, sus estudiantes y las empresas, con el fin de generar un entorno productivo y social más sólido, participativo y con mayores oportunidades, facilitando la preparación, el lanzamiento y la gestión de programas de practicantes a nivel nacional." },
  "filosofia.lema": { etiqueta: "Filosofía · Lema", valor: "Inmejorable servicio" },
  "filosofia.texto": { etiqueta: "Filosofía · Descripción", valor: "Cada proceso que gestionamos —una vacante, un programa de practicantes o un curso— se mide por la experiencia de quien lo recibe. Por eso trabajamos con cercanía, rapidez y la seriedad que su organización merece." },
  "bienestar.texto": { etiqueta: "Bienestar · Descripción", valor: "Maslow Consulting Group fue reconocida como Empresa Promotora de Bienestar 2026 por Factor Wellbeing 360, el proceso de certificación del Instituto del Propósito y Bienestar Integral de Tecmilenio, que distingue a las organizaciones que invierten en el bienestar de sus colaboradores." },
} as const;

export type ClaveTexto = keyof typeof textosEditables;
