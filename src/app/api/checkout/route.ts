import { NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { adminDb } from '@/lib/firebase-admin';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { priceId, userId, userEmail, successUrl, cancelUrl, items, productId } = body;
    const origin = req.headers.get('origin') || process.env.NEXT_PUBLIC_BASE_URL || 'https://costurasanabeldata.web.app';

    // Validación básica
    if (!userId && !userEmail) {
      // It's allowed for guests if we don't have userId yet, but since we are relying on userId, let's keep the check
      // For now we will allow it to fail slightly later or just check that we at least have items.
    }
    
    if (!priceId && (!items || items.length === 0)) {
       return NextResponse.json({ error: 'priceId o items son requeridos.' }, { status: 400 });
    }

    const mode = body.mode === 'subscription' ? 'subscription' : 'payment';
    
    // Evitar que un usuario que ya es premium genere múltiples suscripciones
    let existingCustomerId = null;
    if (mode === 'subscription' && userId && userId !== 'guest' && adminDb) {
      const userRef = adminDb.collection('users').doc(userId);
      const userDoc = await userRef.get();
      if (userDoc.exists) {
        const userData = userDoc.data();
        existingCustomerId = userData?.stripeCustomerId;
        
        if (userData?.isPremium) {
          return NextResponse.json({ error: 'Ya tienes una suscripción activa al Club.' }, { status: 400 });
        }

        // Blindaje extra: Preguntar directamente a Stripe si tiene alguna suscripción viva o atascada
        if (existingCustomerId) {
          const subs = await stripe.subscriptions.list({ customer: existingCustomerId, status: 'active' });
          const pastDueSubs = await stripe.subscriptions.list({ customer: existingCustomerId, status: 'past_due' });
          
          if (subs.data.length > 0 || pastDueSubs.data.length > 0) {
            return NextResponse.json({ 
              error: 'Ya tienes una suscripción en curso. Por favor, ve a la sección "Mi Suscripción" y haz clic en "Portal de Stripe" para actualizar tu tarjeta.' 
            }, { status: 400 });
          }
        }
      }
    }

    let line_items = [];
    let metadataIds = '';

    let hasPhysicalItems = false;

    if (priceId) {
      line_items = [{ price: priceId, quantity: 1 }];
      metadataIds = productId || 'club';
    } else {
      // Precio dinámico, leemos de los items del carrito.
      hasPhysicalItems = items.some((item: any) => item.category === 'kit' || item.category === 'article');
      
      line_items = items.map((item: any) => ({
        price_data: {
          currency: 'eur',
          product_data: {
            name: item.initial ? `${item.title} (Bordado: ${item.initial})` : `${item.title}`, // El IVA se añade en Stripe
          },
          unit_amount: Math.round((item.price + (item.initial?.trim() ? 6 : 0)) * 100), // Precio Base a céntimos, Stripe calculará el IVA.
          tax_behavior: 'exclusive', // Importante para que Stripe sepa que debe sumar impuestos al valor dado.
        },
        quantity: 1,
      }));
      metadataIds = items.map((i: any) => i.id).join(',');
    }

    // Configuración base de la sesión de Checkout
    const sessionConfig: any = {
      billing_address_collection: 'auto',
      allow_promotion_codes: true,
      customer_email: existingCustomerId ? undefined : userEmail,
      customer: existingCustomerId || undefined,
      line_items: line_items,
      mode: mode,
      automatic_tax: { enabled: true },
      phone_number_collection: { enabled: true },
      custom_fields: [
        {
          key: 'dni',
          label: { type: 'custom', custom: 'DNI / NIE / Pasaporte (ID de tu país)' },
          type: 'text',
          optional: false,
        }
      ],
      success_url: successUrl || `${origin}/club/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: cancelUrl || `${origin}/cart`,
      metadata: {
        userId: userId || 'guest',
        priceId: priceId || 'dynamic',
        productId: metadataIds,
        hasPhysicalItems: hasPhysicalItems ? 'true' : 'false',
      },
      client_reference_id: userId,
    };

    // Si es un pago único, le decimos a Stripe que genere una factura en PDF
    if (mode === 'payment') {
      sessionConfig.invoice_creation = { enabled: true };
    }

    // Si hay artículos físicos, solicitamos la dirección de envío
    if (hasPhysicalItems) {
      sessionConfig.shipping_address_collection = {
        allowed_countries: ['ES'], // Ajusta aquí si envías a otros países
      };
    }

    const session = await stripe.checkout.sessions.create(sessionConfig);

    return NextResponse.json({ sessionId: session.id, url: session.url });
  } catch (error: any) {
    console.error('Error creando la sesión de Stripe:', error);
    return NextResponse.json(
      { error: error.message || 'Error interno del servidor.' },
      { status: 500 }
    );
  }
}
