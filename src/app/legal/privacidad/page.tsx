import React from 'react';

export default function Privacidad() {
  return (
    <div className="container mx-auto px-4 py-16 max-w-4xl">
      <h1 className="text-4xl font-headline text-primary mb-8">Política de Privacidad</h1>

      <div className="prose prose-slate max-w-none space-y-6 text-muted-foreground">
        <p>En Costuras Anabel valoramos tu privacidad y nos comprometemos a proteger los datos personales que nos facilitas. Esta Política de Privacidad está adaptada al Reglamento General de Protección de Datos (RGPD) de la Unión Europea y a la Ley Orgánica 3/2018 de Protección de Datos Personales y garantía de los derechos digitales (LOPDGDD).</p>

        <section>
          <h2 className="text-2xl font-bold text-foreground mb-4">1. Responsable del Tratamiento</h2>
          <ul className="list-disc pl-6 space-y-1">
            <li><strong>Titular de la página web:</strong> [Anabel Jiménez Muñoz]</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-foreground mb-4">2. ¿Qué datos recopilamos y con qué finalidad?</h2>
          <p>Tratamos la información que nos facilitas con las siguientes finalidades:</p>
          <ul className="list-disc pl-6 mt-2 space-y-1">
            <li><strong>Gestión de clientes y pedidos:</strong> Para procesar la compra de patrones y la suscripción al Club de Costura, crear tu cuenta y darte acceso a los contenidos. Datos: Nombre, apellidos, correo electrónico y dirección (con fines de facturación).</li>
            <li><strong>Pagos:</strong> Los pagos se procesan a través de la pasarela segura Stripe. <strong>Nosotros no almacenamos los datos de tu tarjeta de crédito/débito.</strong> Stripe nos proporciona un token seguro y confirmación del pago para habilitar tu acceso.</li>
            <li><strong>Comunicaciones y Soporte:</strong> Para responder a tus dudas y ofrecer asistencia técnica.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-foreground mb-4">3. Base Legitimadora del Tratamiento</h2>
          <p>La base legal para el tratamiento de tus datos es:</p>
          <ul className="list-disc pl-6 mt-2 space-y-1">
            <li><strong>Ejecución del contrato:</strong> Necesaria para procesar tus compras y mantener tu suscripción al Club.</li>
            <li><strong>Consentimiento del interesado:</strong> Para el registro en la plataforma y contacto vía email o formularios.</li>
            <li><strong>Cumplimiento de obligaciones legales:</strong> Para el mantenimiento de registros de facturación e impuestos.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-foreground mb-4">4. Destinatarios de los Datos</h2>
          <p>Tus datos no serán cedidos a terceros, salvo obligación legal, o en los siguientes casos que son estrictamente necesarios para el funcionamiento del servicio:</p>
          <ul className="list-disc pl-6 mt-2 space-y-1">
            <li><strong>Stripe:</strong> Como pasarela de pago para gestionar el cobro de tus compras e impuestos.</li>
            <li><strong>Firebase/Google Cloud:</strong> Como infraestructura de bases de datos y alojamiento de la plataforma.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-foreground mb-4">5. Tus Derechos (ARCO)</h2>
          <p>Cualquier persona tiene derecho a obtener confirmación sobre si en Costuras Anabel estamos tratando datos personales que les conciernan o no. Tienes derecho a:</p>
          <ul className="list-disc pl-6 mt-2 space-y-1">
            <li>Solicitar el acceso a tus datos personales.</li>
            <li>Solicitar su rectificación o supresión.</li>
            <li>Solicitar la limitación de su tratamiento.</li>
            <li>Oponerte al tratamiento.</li>
            <li>Solicitar la portabilidad de los datos.</li>
          </ul>
          <p>Para ejercer estos derechos, debes enviar un correo electrónico a [Email de contacto] adjuntando copia de tu DNI o documento equivalente.</p>
        </section>
      </div>
    </div>
  );
}
