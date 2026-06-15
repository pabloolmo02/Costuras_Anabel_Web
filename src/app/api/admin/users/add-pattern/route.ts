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

    const { targetUid, patternId } = await req.json();
    if (!targetUid || !patternId) {
      return NextResponse.json({ error: 'Faltan parámetros (targetUid o patternId)' }, { status: 400 });
    }

    const userRef = adminDb.collection('users').doc(targetUid);
    const userDoc = await userRef.get();

    const currentPatterns = userDoc.exists ? (userDoc.data()?.purchasedPatterns || []) : [];
    
    if (currentPatterns.includes(patternId)) {
      return NextResponse.json({ error: 'El usuario ya tiene acceso a este contenido' }, { status: 400 });
    }

    const updatedPatterns = [...currentPatterns, patternId];

    if (!userDoc.exists) {
      await userRef.set({
        purchasedPatterns: updatedPatterns,
        updatedAt: new Date().toISOString()
      }, { merge: true });
    } else {
      await userRef.update({
        purchasedPatterns: updatedPatterns,
        updatedAt: new Date().toISOString()
      });
    }

    return NextResponse.json({ success: true, purchasedPatterns: updatedPatterns });
  } catch (error: any) {
    console.error('Error adding pattern:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
