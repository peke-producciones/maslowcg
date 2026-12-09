import type { Metadata } from "next";
import Link from "next/link";
import { DocumentoLegal } from "@/components/sitio/documento-legal";
import { FECHA_AVISO, responsable } from "@/content/legal";

export const metadata: Metadata = {
  title: "Términos y condiciones",
  description: "Términos y condiciones de uso del sitio y la bolsa de empleo de Maslow Consulting Group.",
  alternates: { canonical: "/terminos" },
};

export default function Terminos() {
  return (
    <DocumentoLegal titulo="Términos y condiciones de uso" actualizado={FECHA_AVISO}>
      <p>Estos términos regulan el uso de maslowcg.com y de su bolsa de empleo, operados por {responsable.razonSocial} (“Maslow”). Al usar el sitio o crear una cuenta, usted los acepta.</p>
      <h2>1. Servicio gratuito para candidatos</h2>
      <p>Crear una cuenta, postularse y dar seguimiento a sus postulaciones no tiene costo. <strong>Maslow nunca le pedirá un pago</strong> para postularse, ser entrevistado o ser contratado. Si alguien le solicita dinero a nombre de Maslow, repórtelo a {responsable.correoPrivacidad}.</p>
      <h2>2. Su cuenta</h2>
      <ul>
        <li>Debe proporcionar información verdadera y mantenerla actualizada.</li>
        <li>Es responsable de la confidencialidad de su contraseña y de la actividad en su cuenta.</li>
        <li>Puede eliminar su cuenta en cualquier momento desde <Link href="/candidato/privacidad">Mi cuenta → Privacidad</Link>.</li>
      </ul>
      <h2>3. Vacantes</h2>
      <p>Las vacantes se publican con información proporcionada por empresas clientes. Por confidencialidad, el nombre de la empresa se comparte durante el proceso. Maslow no garantiza la contratación ni la permanencia de una vacante, que puede cerrarse sin previo aviso cuando se cubre.</p>
      <h2>4. Uso aceptable</h2>
      <p>No está permitido publicar información falsa, suplantar a otra persona, subir archivos con virus, automatizar postulaciones ni extraer información del sitio de forma masiva.</p>
      <h2>5. Propiedad intelectual</h2>
      <p>La marca, logotipos, textos y diseño del sitio pertenecen a Maslow o a sus titulares. El distintivo “Empresa Promotora de Bienestar 2026” pertenece a Factor Wellbeing 360 y se muestra con autorización.</p>
      <h2>6. Datos personales</h2>
      <p>El tratamiento de sus datos se rige por nuestro <Link href="/aviso-de-privacidad">aviso de privacidad</Link>.</p>
      <h2>7. Legislación aplicable</h2>
      <p>Estos términos se rigen por las leyes de los Estados Unidos Mexicanos; cualquier controversia se someterá a los tribunales competentes de Monterrey, Nuevo León.</p>
    </DocumentoLegal>
  );
}
