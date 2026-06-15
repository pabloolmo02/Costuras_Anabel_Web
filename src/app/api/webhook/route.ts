import { NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { adminDb } from '@/lib/firebase-admin';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY || 're_dummy');

// Stripe necesita el cuerpo de la petición en bruto (raw) para verificar la firma
export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get('stripe-signature') as string;

  let event;

  try {
    // Verificamos que la petición viene realmente de Stripe usando nuestro webhook secret
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    
    if (!webhookSecret) {
      console.warn('⚠️ No se ha configurado STRIPE_WEBHOOK_SECRET.');
      return NextResponse.json({ error: 'Webhook secret no configurado' }, { status: 400 });
    }

    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (error: any) {
    console.error(`❌ Error verificando la firma del Webhook: ${error.message}`);
    return NextResponse.json({ error: `Webhook Error: ${error.message}` }, { status: 400 });
  }

  // Si la firma es correcta, procesamos el evento según su tipo
  try {
    if (!adminDb) {
      throw new Error('Firebase Admin no está inicializado, no podemos guardar la compra en la base de datos.');
    }

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as any;
        const userId = session.client_reference_id || session.metadata?.userId;
        const productId = session.metadata?.productId || 'club'; // 'club' o 'patron1,patron2'
        const hasPhysicalItems = session.metadata?.hasPhysicalItems === 'true';

        // Manejo de productos físicos (Kits y Artículos)
        if (hasPhysicalItems && session.payment_status === 'paid') {
          const productIds = productId.split(',');
          const shippingDetails = session.shipping_details;
          const customerEmail = session.customer_details?.email || session.customer_email;
          const customerName = shippingDetails?.name || session.customer_details?.name || 'Cliente';
          const address = shippingDetails?.address;

          const purchasedProductNames: string[] = [];

          for (const pid of productIds) {
            const productRef = adminDb.collection('products').doc(pid);
            const productSnap = await productRef.get();
            if (productSnap.exists) {
              const pData = productSnap.data();
              purchasedProductNames.push(pData?.title || pid);
              // Si es un producto físico con stock, lo decrementamos
              if ((pData?.category === 'kit' || pData?.category === 'article') && pData.stock > 0) {
                await productRef.update({ stock: pData.stock - 1 });
                console.log(`✅ Stock decrementado para ${pData.title}`);
              }
            }
          }

          // Enviar correo a Anabel con los detalles
          if (address && process.env.RESEND_API_KEY) {
            const addressString = `${address.line1}, ${address.line2 ? address.line2 + ', ' : ''}${address.postal_code} ${address.city}, ${address.state || ''}, ${address.country}`;
            try {
              await resend.emails.send({
                from: 'Costuras Anabel <onboarding@resend.dev>', // Por defecto en pruebas sin dominio verificado
                to: process.env.ADMIN_EMAIL || 'anabel@costurasanabel.com', // El correo de Anabel
                subject: `🎁 NUEVO PEDIDO FÍSICO: ${customerName}`,
                html: `
                  <div style="font-family: sans-serif; color: #333;">
                    <h2 style="color: #c94b7a;">¡Tienes un nuevo pedido para enviar! 📦</h2>
                    <p><strong>Cliente:</strong> ${customerName} (<a href="mailto:${customerEmail}">${customerEmail}</a>)</p>
                    <p><strong>Artículos comprados:</strong></p>
                    <ul>
                      ${purchasedProductNames.map(p => `<li>${p}</li>`).join('')}
                    </ul>
                    <p><strong>Dirección de envío:</strong></p>
                    <div style="background-color: #f9f9f9; padding: 15px; border-radius: 8px;">
                      <p style="margin:0;">${customerName}</p>
                      <p style="margin:0;">${address.line1}</p>
                      ${address.line2 ? `<p style="margin:0;">${address.line2}</p>` : ''}
                      <p style="margin:0;">${address.postal_code} ${address.city}</p>
                      <p style="margin:0;">${address.state || ''} ${address.country}</p>
                    </div>
                  </div>
                `
              });
              console.log('✅ Email de nuevo pedido enviado a Anabel');
            } catch (emailError) {
              console.error('❌ Error enviando email con Resend:', emailError);
            }
          }
        }

        // Manejo de productos digitales (Patrones y Club)
        if (userId && userId !== 'guest') {
          const userRef = adminDb.collection('users').doc(userId);

          if (productId === 'club') {
            const isActuallyPaid = session.payment_status === 'paid';
            await userRef.set(
              { 
                isPremium: isActuallyPaid, 
                stripeSubscriptionId: session.subscription || null,
                stripeCustomerId: session.customer || null,
                cancelAtPeriodEnd: false,
                updatedAt: new Date().toISOString() 
              },
              { merge: true }
            );
            if (isActuallyPaid) {
              console.log(`✅ Suscripción Club validada para ${userId}`);
            } else {
              console.log(`⏳ Suscripción Club creada pero PENDIENTE DE PAGO (3DS) para ${userId}`);
            }
          } else if (session.payment_status === 'paid') {
            // Son patrones comprados
            const patternIds = productId.split(',');
            const userDoc = await userRef.get();
            const currentPatterns = userDoc.exists ? (userDoc.data()?.purchasedPatterns || []) : [];
            // Filtramos para añadir solo los nuevos IDs y no tener duplicados
            const updatedPatterns = Array.from(new Set([...currentPatterns, ...patternIds]));

            await userRef.set(
              { purchasedPatterns: updatedPatterns, updatedAt: new Date().toISOString() },
              { merge: true }
            );
            console.log(`✅ Patrones/Artículos añadidos a la cuenta de ${userId}: ${patternIds}`);
          }
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as any;
        const customerId = subscription.customer;
        
        console.log(`Suscripción cancelada definitivamente en Stripe para el customer: ${customerId}`);
        
        if (customerId) {
          // Buscamos al usuario por stripeCustomerId
          const usersSnapshot = await adminDb.collection('users').where('stripeCustomerId', '==', customerId).get();
          
          if (!usersSnapshot.empty) {
            const userDoc = usersSnapshot.docs[0];
            await userDoc.ref.update({
              isPremium: false,
              stripeSubscriptionId: null,
              cancelAtPeriodEnd: false,
              updatedAt: new Date().toISOString()
            });
            console.log(`✅ Acceso revocado para el usuario ${userDoc.id}`);
          } else {
            console.warn(`No se encontró un usuario en Firestore para el customer: ${customerId}`);
          }
        }
        break;
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as any;
        const customerId = subscription.customer;
        const cancelAtPeriodEnd = subscription.cancel_at_period_end;
        const status = subscription.status; // 'active', 'past_due', 'canceled', etc
        
        if (customerId) {
          const usersSnapshot = await adminDb.collection('users').where('stripeCustomerId', '==', customerId).get();
          
          if (!usersSnapshot.empty) {
            const userDoc = usersSnapshot.docs[0];
            
            // Lógica de acceso con periodo de gracia para pagos fallidos (Smart Retries)
            const activeStatuses = ['active', 'trialing', 'past_due'];
            const isPremium = activeStatuses.includes(status);

            await userDoc.ref.update({
              isPremium: isPremium,
              cancelAtPeriodEnd: cancelAtPeriodEnd,
              updatedAt: new Date().toISOString()
            });
            console.log(`✅ Estado de suscripción actualizado a ${status} (Premium: ${isPremium}, Cancel: ${cancelAtPeriodEnd}) para ${userDoc.id}`);
          }
        }
        break;
      }

      default:
        console.log(`Evento no manejado: ${event.type}`);
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error: any) {
    console.error('Error procesando el evento:', error);
    return NextResponse.json(
      { error: 'Error interno guardando los datos' },
      { status: 500 }
    );
  }
}
