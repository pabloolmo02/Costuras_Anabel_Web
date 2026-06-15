import React from 'react';

export default function AvisoLegal() {
  return (
    <div className="container mx-auto px-4 py-16 max-w-4xl">
      <h1 className="text-4xl font-headline text-primary mb-8">Aviso Legal</h1>

      <div className="prose prose-slate max-w-none space-y-6 text-muted-foreground">
        <section>
          <h2 className="text-2xl font-bold text-foreground mb-4">1. Datos Identificativos</h2>
          <p>En cumplimiento con el deber de información recogido en el artículo 10 de la Ley 34/2002, de 11 de julio, de Servicios de la Sociedad de la Información y del Comercio Electrónico (LSSI-CE), a continuación se reflejan los siguientes datos:</p>
          <ul className="list-disc pl-6 mt-2 space-y-1">
            <li><strong>Titular de la página web:</strong> [Anabel Jiménez Muñoz]</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-foreground mb-4">2. Objeto</h2>
          <p>El presente Aviso Legal regula el acceso, navegación y uso de la Web, así como las responsabilidades derivadas de la utilización de sus contenidos (textos, gráficos, dibujos, diseños, códigos, software, fotografías, música, vídeos, sonidos, bases de datos, imágenes, expresiones e informaciones, así como cualquier otra creación protegida por las leyes nacionales y los tratados internacionales sobre propiedad intelectual e industrial).</p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-foreground mb-4">3. Propiedad Intelectual e Industrial</h2>
          <p>Costuras Anabel es titular o cuenta con las licencias correspondientes sobre los derechos de explotación de propiedad intelectual e industrial de la Web, así como de los contenidos disponibles a través de la misma (especialmente patrones de costura, tutoriales en vídeo y material didáctico).</p>
          <p>En ningún caso se entenderá que el acceso, navegación y utilización de la Web por parte del Usuario implica una renuncia, transmisión, licencia o cesión total ni parcial de dichos derechos por parte de Costuras Anabel.</p>
          <p>En consecuencia, no está permitido suprimir, eludir o manipular el aviso de derechos de autor ("copyright") y cualesquiera otros datos de identificación de los derechos de Costuras Anabel o de sus titulares incorporados a los contenidos, así como los dispositivos técnicos de protección, las huellas digitales o cualesquiera mecanismos de información y/o de identificación que pudieren contenerse en los contenidos.</p>
          <p>Está estrictamente prohibido modificar, copiar, reutilizar, explotar, reproducir, comunicar públicamente, hacer segundas o posteriores publicaciones, cargar archivos, enviar por correo, transmitir, usar, tratar o distribuir de cualquier forma la totalidad o parte de los contenidos incluidos en la Web para propósitos públicos o comerciales, si no se cuenta con la autorización expresa y por escrito de Costuras Anabel.</p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-foreground mb-4">4. Responsabilidad y Garantías</h2>
          <p>Costuras Anabel declara que ha adoptado las medidas necesarias que, dentro de sus posibilidades y el estado de la tecnología, permitan el correcto funcionamiento de su Web así como la ausencia de virus y componentes dañinos. Sin embargo, Costuras Anabel no puede hacerse responsable de:</p>
          <ul className="list-disc pl-6 mt-2 space-y-1">
            <li>La continuidad y disponibilidad de los contenidos y servicios.</li>
            <li>La ausencia de errores en dichos contenidos ni la corrección de cualquier defecto que pudiera ocurrir.</li>
            <li>La ausencia de virus y/o demás componentes dañinos en la Web o en el servidor que lo suministra.</li>
            <li>Los daños o perjuicios que cause cualquier persona que vulnere los sistemas de seguridad de la Web.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-foreground mb-4">5. Legislación Aplicable y Jurisdicción</h2>
          <p>Las relaciones establecidas entre Costuras Anabel y el Usuario se regirán por lo dispuesto en la normativa española vigente. Costuras Anabel y el Usuario, con renuncia expresa a cualquier otro fuero que pudiera corresponderles, someterán cualesquiera controversias y/o litigios al conocimiento de los Juzgados y Tribunales de la ciudad de [Ciudad de registro, ej. Madrid].</p>
        </section>
      </div>
    </div>
  );
}
