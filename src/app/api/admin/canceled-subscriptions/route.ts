import { NextResponse } from 'next/server';
import { adminAuth, adminDb } from '@/lib/firebase-admin';
import { stripe } from '@/lib/stripe';

export async function GET(req: Request) {
  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }
    
    const token = authHeader.split('Bearer ')[1];
    const decodedToken = await adminAuth.verifyIdToken(token);
    
    // Verificamos si es admin
    const userDoc = await adminDb.collection('users').doc(decodedToken.uid).get();
    if (!userDoc.exists || !userDoc.data()?.isAdmin) {
      return NextResponse.json({ error: 'Acceso denegado' }, { status: 403 });
    }

    // Obtenemos el listado de Stripe (las últimas 100 cancelaciones)
    const subscriptions = await stripe.subscriptions.list({
      status: 'canceled',
      limit: 100,
      expand: ['data.customer']
    });

    const canceledUsers = subscriptions.data.map(sub => {
      const customer = sub.customer as any;
      return {
        id: sub.id,
        name: customer?.name || customer?.shipping?.name || 'Desconocido',
        email: customer?.email || '',
        phone: customer?.phone || customer?.shipping?.phone || 'No disponible',
        canceledAt: sub.canceled_at ? new Date(sub.canceled_at * 1000).toISOString() : null,
      };
    });

    return NextResponse.json(canceledUsers);
  } catch (error: any) {
    console.error('Error fetching canceled subscriptions:', error);
    return NextResponse.json({ error: 'Error interno conectando con Stripe' }, { status: 500 });
  }
}
