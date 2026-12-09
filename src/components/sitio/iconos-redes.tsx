/** Íconos de línea (trazo) para redes sociales, en el estilo de lucide. */
type P = { className?: string };
const props = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };

export const IconoInstagram = ({ className }: P) => (
  <svg {...props} className={className}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" /></svg>
);
export const IconoFacebook = ({ className }: P) => (
  <svg {...props} className={className}><path d="M15 3h-2.5A3.5 3.5 0 0 0 9 6.5V10H6.5v3.5H9V21h3.5v-7.5H15l.5-3.5h-3V7a1 1 0 0 1 1-1H15z" /></svg>
);
export const IconoLinkedin = ({ className }: P) => (
  <svg {...props} className={className}><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M8 10.5V16.5M8 7.5v.01M12 16.5v-3.5a2 2 0 0 1 4 0v3.5M12 10.5v6" /></svg>
);
export const IconoTiktok = ({ className }: P) => (
  <svg {...props} className={className}><path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5" /><path d="M14 3c.4 2.6 2.2 4.3 5 4.5" /></svg>
);
export const IconoWhatsapp = ({ className }: P) => (
  <svg {...props} className={className}><path d="M4.5 19.5l1.2-3.6A8 8 0 1 1 8.6 18.6z" /><path d="M9.2 8.6c.2-.4.6-.4.8-.1l.8 1.6c.1.3 0 .6-.2.8l-.4.4c.5 1.1 1.4 2 2.5 2.5l.4-.4c.2-.2.5-.3.8-.2l1.6.8c.3.2.3.6-.1.8-1 .7-2.3.8-3.4.2a7.2 7.2 0 0 1-3-3c-.6-1.1-.5-2.4.2-3.4z" /></svg>
);
