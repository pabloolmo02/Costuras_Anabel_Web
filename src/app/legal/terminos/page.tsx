import React from 'react';

export default function Terminos() {
  return (
    <div className="container mx-auto px-4 py-16 max-w-4xl">
      <h1 className="text-4xl font-headline text-primary mb-8">Términos y Condiciones de Venta</h1>
      
      <div className="prose prose-slate max-w-none space-y-6 text-muted-foreground">
        <p>Las presentes Condiciones Generales de Venta regulan la compra de patrones digitales y la suscripción al "Club de Costura" a través del sitio web de Costuras Anabel.</p>

        <section>
          <h2 className="text-2xl font-bold text-foreground mb-4">1. Productos y Servicios</h2>
          <p>Costuras Anabel ofrece dos modalidades de productos digitales:</p>
          <ul className="list-disc pl-6 mt-2 space-y-1">
            <li><strong>Patrones Individuales:</strong> Archivos digitales descargables (PDF) y acceso a los tutoriales correspondientes.</li>
            <li><strong>Club de Costura:</strong> Suscripción mensual que otorga acceso a patrones exclusivos, tutoriales, directos y una comunidad privada mientras la suscripción se mantenga activa.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-foreground mb-4">2. Pagos y Precios</h2>
          <p>Los precios están expresados en Euros (€) e incluyen los impuestos aplicables. Los pagos se procesan de forma totalmente segura mediante la plataforma <strong>Stripe</strong>. No almacenamos los datos de pago en nuestros servidores.</p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-foreground mb-4">3. Suscripción al Club y Política de Bajas</h2>
          <p>El Club de Costura funciona bajo una suscripción recurrente mensual (pago automático mes a mes desde el día de la inscripción).</p>
          <p><strong>Cómo darse de baja:</strong> El usuario puede cancelar su suscripción en cualquier momento desde la sección "Gestión de Suscripción" dentro de su Zona Privada.</p>
          <p><strong>Efecto de la baja:</strong> Al cancelar, no se emitirán reembolsos parciales del mes en curso. La cancelación detendrá los cobros futuros, pero el usuario mantendrá acceso a todo el contenido del Club hasta el final de su período de facturación actual.</p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-foreground mb-4">4. Propiedad Intelectual y Prohibición de Reventa</h2>
          <p>Al comprar un patrón o acceder al Club, adquieres una <strong>licencia de uso personal y no transferible</strong>. Costuras Anabel retiene todos los derechos de autor.</p>
          <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 text-primary my-4">
            <strong>Está estrictamente prohibido:</strong> Compartir, vender, distribuir, publicar en internet o ceder a terceros los archivos PDF, los vídeos o cualquier contenido de esta web. La vulneración de esta cláusula conllevará la expulsión inmediata de la plataforma (sin derecho a reembolso) y las acciones legales pertinentes.
          </div>
          <p>Puedes vender las prendas físicas que tú misma cosas usando estos patrones a pequeña escala (artesanal), pero bajo ninguna circunstancia el patrón en sí.</p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-foreground mb-4">5. Renuncia al Derecho de Desistimiento</h2>
          <div className="bg-amber-50 p-4 rounded-xl border border-amber-200 text-amber-900 my-4">
            <p className="font-bold mb-2">Pérdida del derecho de desistimiento de 14 días:</p>
            <p>De acuerdo con el Art. 103 m) del Real Decreto Legislativo 1/2007 (Ley General para la Defensa de los Consumidores y Usuarios), al tratarse de contenido digital sin soporte material y cuya ejecución comienza de forma inmediata tras el pago, <strong>el usuario consiente expresamente y es consciente de que pierde su derecho legal de desistimiento</strong> (devolución) en el momento en que se completa la transacción y se le otorga acceso a los archivos o a la zona premium.</p>
          </div>
          <p>Por tanto, no se admiten cambios ni devoluciones de los patrones digitales o cuotas del Club una vez abonados.</p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-foreground mb-4">6. Modificación de los Términos</h2>
          <p>Costuras Anabel se reserva el derecho de modificar estos términos (incluyendo tarifas del Club) avisando a los suscriptores con antelación suficiente. Si el usuario no está de acuerdo con los nuevos términos, podrá dar de baja su suscripción antes de que estos entren en vigor.</p>
        </section>
      </div>
    </div>
  );
}
