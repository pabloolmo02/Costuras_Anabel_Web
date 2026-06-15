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

    // Obtener el documento del usuario desde Firestore
    const userRef = adminDb.collection('users').doc(userId);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 });
    }

    const userData = userDoc.data();
    const stripeSubscriptionId = userData?.stripeSubscriptionId;

    if (!stripeSubscriptionId || typeof stripeSubscriptionId !== 'string' || !stripeSubscriptionId.startsWith('sub_')) {
      // Es una cuenta asignada manualmente desde Firebase (sin suscripción real en Stripe)
      // La cancelamos de forma inmediata en la base de datos
      await userRef.update({
        isPremium: false,
        cancelAtPeriodEnd: false,
        stripeSubscriptionId: null, // Limpiamos basura si la hubiera
        updatedAt: new Date().toISOString()
      });

      return NextResponse.json({ 
        success: true, 
        message: 'Suscripción manual cancelada inmediatamente.'
      }, { status: 200 });
    }

    // Actualizar la suscripción en Stripe para cancelarla al final del período
    const updatedSubscription = await stripe.subscriptions.update(stripeSubscriptionId, {
      cancel_at_period_end: true,
    });

    // Actualizar Firestore para reflejar el estado pendiente de cancelación
    await userRef.update({
      cancelAtPeriodEnd: true,
      updatedAt: new Date().toISOString()
    });

    return NextResponse.json({ 
      success: true, 
      message: 'Suscripción cancelada al final del período',
      subscription: updatedSubscription 
    }, { status: 200 });

  } catch (error: any) {
    console.error('Error al cancelar la suscripción:', error);
    return NextResponse.json(
      { error: error.message || 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
