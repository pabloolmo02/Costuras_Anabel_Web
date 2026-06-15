import * as admin from 'firebase-admin';

function initFirebase() {
  if (admin.apps.length > 0) {
    return admin.apps[0]!;
  }

  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'costurasanabeldata';

  try {
    if (process.env.FIREBASE_ADMIN_PRIVATE_KEY && process.env.FIREBASE_ADMIN_CLIENT_EMAIL) {
      return admin.initializeApp({
        credential: admin.credential.cert({
          projectId: projectId,
          clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY.replace(/\\n/g, '\n'),
        }),
      });
    } else {
      return admin.initializeApp({ projectId });
    }
  } catch (error: any) {
    console.error('Error inicializando Firebase Admin:', error);
    // En caso de que se haya inicializado simultáneamente por otra instancia de Vercel/Next.js
    if (admin.apps.length > 0) {
      return admin.apps[0]!;
    }
    throw error;
  }
}

const app = initFirebase();
export const adminDb = app.firestore();
export const adminAuth = app.auth();
