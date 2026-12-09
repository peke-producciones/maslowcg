import type { Metadata } from "next";
import Link from "next/link";
import { DocumentoLegal } from "@/components/sitio/documento-legal";
import { FECHA_AVISO, responsable, VERSION_AVISO } from "@/content/legal";

export const metadata: Metadata = {
  title: "Aviso de privacidad",
  description: "Aviso de privacidad integral de Maslow Consulting Group para candidatos, clientes y visitantes del sitio.",
  alternates: { canonical: "/aviso-de-privacidad" },
};

export default function AvisoPrivacidad() {
  const r = responsable;
  return (
    <DocumentoLegal titulo="Aviso de privacidad integral" actualizado={`${FECHA_AVISO} (versión ${VERSION_AVISO})`}>
      <h2>1. Responsable</h2>
      <p>{r.razonSocial} (“Maslow Consulting Group” o “Maslow”), con RFC {r.rfc} y domicilio en {r.domicilio}, es responsable del tratamiento de sus datos personales. Para cualquier asunto relacionado con este aviso puede escribir a <a href={`mailto:${r.correoPrivacidad}`}>{r.correoPrivacidad}</a>.</p>

      <h2>2. Datos personales que tratamos</h2>
      <ul>
        <li><strong>Candidatos:</strong> nombre, correo, teléfono y WhatsApp, ciudad, fecha de nacimiento (opcional), universidad, carrera, semestre o fecha de egreso, idiomas, habilidades, experiencia, enlaces profesionales, disponibilidad, preferencias de vacantes y su currículum (CV) en PDF.</li>
        <li><strong>Clientes y prospectos:</strong> nombre, empresa, puesto, correo, teléfono, ciudad y el contenido de su solicitud.</li>
        <li><strong>Navegación:</strong> páginas visitadas, fuente de llegada (por ejemplo, Instagram o LinkedIn), tipo de dispositivo e identificadores anónimos guardados en su navegador.</li>
      </ul>
      <p>No solicitamos datos personales sensibles. Le pedimos <strong>no incluir en su CV</strong> información sobre salud, religión, afiliación política o sindical, origen étnico, preferencia sexual ni fotografías de documentos oficiales.</p>

      <h2>3. Finalidades</h2>
      <p><strong>Finalidades necesarias</strong> para la relación con usted:</p>
      <ul>
        <li>Crear y administrar su cuenta de candidato.</li>
        <li>Recibir y evaluar sus postulaciones, contactarle sobre el proceso y comunicarle cambios de estatus.</li>
        <li>Presentar su perfil y CV a la empresa que ofrece la vacante a la que usted se postuló.</li>
        <li>Atender solicitudes de cotización y dar seguimiento comercial a clientes.</li>
        <li>Cumplir obligaciones legales y atender requerimientos de autoridades.</li>
      </ul>
      <p><strong>Finalidades adicionales</strong> (puede negarse sin que afecte las anteriores):</p>
      <ul>
        <li>Enviarle alertas de vacantes que coincidan con sus intereses.</li>
        <li>Elaborar estadísticas agregadas sobre el uso del sitio y la efectividad de nuestras publicaciones.</li>
        <li>Enviarle información sobre nuestros servicios, cursos y eventos.</li>
      </ul>
      <p>Para negarse a las finalidades adicionales, desactive las alertas desde <Link href="/candidato/alertas">su panel</Link> o escriba a {r.correoPrivacidad}.</p>

      <h2>4. Transferencias</h2>
      <p>Compartimos su perfil y CV únicamente con la empresa cliente responsable de la vacante a la que usted se postula, para que evalúe su candidatura. Al enviar una postulación, usted otorga su consentimiento para esa transferencia. No vendemos ni rentamos sus datos personales. También podremos transferirlos cuando la ley lo exija o a autoridades competentes.</p>
      <p>Utilizamos proveedores que tratan datos por nuestra cuenta (encargados), como servicios de alojamiento en la nube, base de datos y envío de correos, bajo obligaciones de confidencialidad y seguridad.</p>

      <h2>5. Derechos de acceso, rectificación, cancelación y oposición (ARCO)</h2>
      <p>Usted puede acceder a sus datos, rectificarlos, cancelarlos u oponerse a su tratamiento, así como revocar su consentimiento:</p>
      <ul>
        <li>Desde <Link href="/candidato/privacidad">Mi cuenta → Privacidad</Link> puede descargar una copia de sus datos y eliminar su cuenta en cualquier momento.</li>
        <li>O bien, enviando una solicitud a {r.correoPrivacidad} con su nombre, el derecho que desea ejercer, una descripción clara de los datos y un medio para comunicarle la respuesta. Responderemos en los plazos que establece la ley.</li>
      </ul>

      <h2>6. Conservación</h2>
      <p>Conservamos los datos de su cuenta mientras esté activa. Si no inicia sesión ni se postula durante 24 meses, le avisaremos por correo y, si no la reactiva, eliminaremos su cuenta y su CV. Las postulaciones se conservan durante el proceso de selección y hasta 12 meses después de concluido, salvo obligación legal.</p>

      <h2>7. Cookies y tecnologías similares</h2>
      <p>Usamos cookies técnicas para mantener su sesión iniciada y recordar la fuente por la que llegó al sitio. Con fines estadísticos podemos usar herramientas de analítica web. Puede borrar o bloquear las cookies desde la configuración de su navegador; algunas funciones, como iniciar sesión, dejarán de operar.</p>

      <h2>8. Seguridad</h2>
      <p>Aplicamos medidas administrativas, técnicas y físicas para proteger sus datos: los CV se guardan en almacenamiento privado, solo el personal autorizado de Maslow puede consultarlos y cada acceso queda registrado.</p>

      <h2>9. Cambios a este aviso</h2>
      <p>Publicaremos cualquier cambio en esta página, indicando la fecha de actualización. Si el cambio requiere su consentimiento, se lo solicitaremos.</p>

      <h2>10. Autoridad</h2>
      <p>Si considera que su derecho a la protección de datos personales ha sido vulnerado, puede acudir a la autoridad competente en la materia (actualmente, la Secretaría Anticorrupción y Buen Gobierno).</p>
    </DocumentoLegal>
  );
}
