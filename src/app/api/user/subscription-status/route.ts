import { NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { adminDb } from '@/lib/firebase-admin';

export async function POST(req: Request) {
  try {
    const { userId } = await req.json();

    if (!userId) {
      return NextResponse.json({ error: 'Falta el ID del usuario' }, { status: 400 });
    }

    if (!adminDb) {
      throw new Error('Firebase Admin no está inicializado.');
    }

    const userRef = adminDb.collection('users').doc(userId);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 });
    }

    const userData = userDoc.data();
    const stripeSubscriptionId = userData?.stripeSubscriptionId;
    const stripeCustomerId = userData?.stripeCustomerId;

    if (!stripeSubscriptionId || typeof stripeSubscriptionId !== 'string' || !stripeSubscriptionId.startsWith('sub_')) {
      return NextResponse.json({ 
        isPremium: userData?.isPremium || false,
        isManual: true,
        currentPeriodEnd: null,
        cancelAtPeriodEnd: userData?.cancelAtPeriodEnd || false,
      }, { status: 200 });
    }

    const subscription = await stripe.subscriptions.retrieve(stripeSubscriptionId);

    return NextResponse.json({ 
      isPremium: userData?.isPremium || false,
      isManual: false,
      currentPeriodEnd: subscription.current_period_end * 1000, // milisegundos
      cancelAtPeriodEnd: subscription.cancel_at_period_end,
      status: subscription.status,
      customerId: stripeCustomerId
    }, { status: 200 });

  } catch (error: any) {
    console.error('Error al obtener estado de suscripción:', error);
    return NextResponse.json(
      { error: error.message || 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
