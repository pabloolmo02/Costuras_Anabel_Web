import React from 'react';

export default function Cookies() {
  return (
    <div className="container mx-auto px-4 py-16 max-w-4xl">
      <h1 className="text-4xl font-headline text-primary mb-8">Política de Cookies</h1>
      
      <div className="prose prose-slate max-w-none space-y-6 text-muted-foreground">
        <p>Esta página web utiliza cookies y tecnologías similares para asegurar el correcto funcionamiento del portal, mejorar la experiencia de usuario y facilitar la integración con nuestra pasarela de pagos.</p>

        <section>
          <h2 className="text-2xl font-bold text-foreground mb-4">1. ¿Qué es una Cookie?</h2>
          <p>Las cookies son pequeños ficheros de texto que se descargan en tu equipo al acceder a determinadas páginas web. Permiten, entre otras cosas, almacenar y recuperar información sobre los hábitos de navegación de un usuario o de su equipo y, dependiendo de la información que contengan, pueden utilizarse para reconocer al usuario.</p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-foreground mb-4">2. ¿Qué tipos de cookies usamos?</h2>
          <p>En Costuras Anabel utilizamos los siguientes tipos de cookies:</p>
          <ul className="list-disc pl-6 mt-2 space-y-1">
            <li><strong>Cookies Técnicas / Estrictamente Necesarias:</strong> Son aquellas necesarias para la navegación y el buen funcionamiento de nuestra página web. Por ejemplo, permiten controlar el tráfico y la comunicación de datos, acceder a áreas de acceso restringido, realizar el proceso de compra de un pedido, o usar elementos de seguridad. En particular, <strong>Stripe</strong> utiliza cookies técnicas esenciales para procesar los pagos de forma segura y prevenir fraudes.</li>
            <li><strong>Cookies de Personalización:</strong> Son aquellas que te permiten acceder al servicio con unas características predefinidas en función de una serie de criterios, como por ejemplo, recordar si has aceptado el banner de cookies.</li>
            <li><strong>Cookies Analíticas:</strong> [Si usas Google Analytics, especifícalo aquí: Son aquellas tratadas por nosotros o por terceros (Google Analytics) que nos permiten cuantificar el número de usuarios y realizar la medición y análisis estadístico del uso de la web].</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-foreground mb-4">3. Gestión de Cookies de Stripe</h2>
          <p>Para gestionar las suscripciones y compras de los patrones, utilizamos los servicios de Stripe. Al proceder al pago, Stripe puede instalar en tu navegador cookies que son estrictamente necesarias para la detección de fraudes y procesar la transacción de forma segura, bajo su propia política de privacidad y cookies.</p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-foreground mb-4">4. ¿Cómo desactivar las Cookies?</h2>
          <p>Puedes restringir, bloquear o borrar las cookies de Costuras Anabel o de cualquier otra página web utilizando tu navegador. Cada navegador tiene una configuración distinta:</p>
          <ul className="list-disc pl-6 mt-2 space-y-1">
            <li><strong>Google Chrome:</strong> Configuración &gt; Privacidad y seguridad &gt; Cookies y otros datos de sitios.</li>
            <li><strong>Mozilla Firefox:</strong> Opciones &gt; Privacidad y seguridad &gt; Historial.</li>
            <li><strong>Safari:</strong> Preferencias &gt; Privacidad.</li>
            <li><strong>Microsoft Edge:</strong> Configuración &gt; Privacidad, búsqueda y servicios.</li>
          </ul>
          <p>Ten en cuenta que si bloqueas las cookies técnicas, es muy probable que no puedas procesar el pago o acceder al área privada del Club de Costura.</p>
        </section>
      </div>
    </div>
  );
}
