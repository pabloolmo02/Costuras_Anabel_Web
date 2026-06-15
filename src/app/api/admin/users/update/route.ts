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

    const { targetUid, isPremium } = await req.json();
    if (!targetUid || typeof isPremium !== 'boolean') {
      return NextResponse.json({ error: 'Faltan parámetros (targetUid o isPremium)' }, { status: 400 });
    }

    const userRef = adminDb.collection('users').doc(targetUid);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      // Si el documento en firestore no existe aún, lo creamos
      await userRef.set({
        isPremium,
        cancelAtPeriodEnd: false,
        updatedAt: new Date().toISOString()
      }, { merge: true });
    } else {
      await userRef.update({
        isPremium,
        updatedAt: new Date().toISOString()
      });
    }

    return NextResponse.json({ success: true, isPremium });
  } catch (error: any) {
    console.error('Error updating user:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
