import { NextResponse } from 'next/server';
import { adminAuth, adminDb } from '@/lib/firebase-admin';

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }
    
    const token = authHeader.split('Bearer ')[1];
    const decodedToken = await adminAuth.verifyIdToken(token);
    
    // Verificamos si es admin
    const adminDoc = await adminDb.collection('users').doc(decodedToken.uid).get();
    if (!adminDoc.exists || !adminDoc.data()?.isAdmin) {
      return NextResponse.json({ error: 'Acceso denegado' }, { status: 403 });
    }

    const { email } = await req.json();
    if (!email) {
      return NextResponse.json({ error: 'Correo electrónico es requerido' }, { status: 400 });
    }

    // Buscamos el usuario por Auth
    let userRecord;
    try {
      userRecord = await adminAuth.getUserByEmail(email);
    } catch (e: any) {
      if (e.code === 'auth/user-not-found') {
        return NextResponse.json({ error: 'No se ha encontrado ninguna cuenta con ese correo.' }, { status: 404 });
      }
      throw e;
    }

    // Obtenemos los datos de Firestore
    const userDoc = await adminDb.collection('users').doc(userRecord.uid).get();
    const userData = userDoc.exists ? userDoc.data() : {};

    return NextResponse.json({
      uid: userRecord.uid,
      email: userRecord.email,
      name: userRecord.displayName || userData?.name || 'Sin nombre',
      phone: userRecord.phoneNumber || userData?.phone || 'Sin teléfono',
      isPremium: userData?.isPremium || false,
      cancelAtPeriodEnd: userData?.cancelAtPeriodEnd || false,
      stripeCustomerId: userData?.stripeCustomerId || null,
      stripeSubscriptionId: userData?.stripeSubscriptionId || null,
      purchasedPatterns: userData?.purchasedPatterns || [],
      createdAt: userRecord.metadata.creationTime,
    });
  } catch (error: any) {
    console.error('Error searching user:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
