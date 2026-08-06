import { NextResponse } from 'next/server';
import Stripe from 'stripe';

const PROJECT_ID = 'costurasanabeldata';
const FIRESTORE_BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;

export async function POST(req: Request) {
  try {
    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (!stripeKey) {
      return NextResponse.json({ error: 'Stripe no configurado' }, { status: 500 });
    }

    const { sessionId, idToken } = await req.json();

    if (!sessionId || !idToken) {
      return NextResponse.json({ error: 'Faltan parámetros' }, { status: 400 });
    }

    // 1. Verificar el pago con Stripe (lado servidor, seguro)
    const stripe = new Stripe(stripeKey, { apiVersion: '2022-11-15' as any });
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status !== 'paid' && session.status !== 'complete') {
      return NextResponse.json({ error: 'El pago no está completado' }, { status: 400 });
    }

    // Verificar que realmente es una compra del club
    if (session.metadata?.productId !== 'club' && session.mode !== 'subscription') {
      return NextResponse.json({ error: 'Esta sesión no corresponde al Club de Costura' }, { status: 400 });
    }

    const userId = session.client_reference_id || session.metadata?.userId;
    if (!userId) {
      return NextResponse.json({ error: 'No se encontró el userId en Stripe' }, { status: 400 });
    }

    // 2. Actualizar Firestore usando la API REST con el token del usuario
    // Esto funciona porque las reglas de Firestore permiten que el usuario escriba su propio doc
    const updateFields = [
      'isPremium', 'stripeSubscriptionId', 'stripeCustomerId', 'cancelAtPeriodEnd', 'updatedAt'
    ];
    const maskParams = updateFields.map(f => `updateMask.fieldPaths=${f}`).join('&');
    const url = `${FIRESTORE_BASE}/users/${userId}?${maskParams}`;

    const body = {
      fields: {
        isPremium: { booleanValue: true },
        stripeSubscriptionId: { stringValue: session.subscription as string || '' },
        stripeCustomerId: { stringValue: session.customer as string || '' },
        cancelAtPeriodEnd: { booleanValue: false },
        updatedAt: { stringValue: new Date().toISOString() },
      },
    };

    const firestoreRes = await fetch(url, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${idToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!firestoreRes.ok) {
      const errText = await firestoreRes.text();
      console.error('Firestore REST error:', errText);
      return NextResponse.json({ error: 'Error actualizando Firestore', detail: errText }, { status: 500 });
    }

    console.log(`✅ Premium activado para userId: ${userId}`);
    return NextResponse.json({ success: true, userId });

  } catch (error: any) {
    console.error('Error en activate-premium:', error?.message);
    return NextResponse.json({ error: error.message || 'Error interno' }, { status: 500 });
  }
}
