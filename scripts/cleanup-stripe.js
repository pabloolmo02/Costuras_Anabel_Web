require('dotenv').config({ path: '.env.local' });
require('dotenv').config({ path: '.env' });

const admin = require('firebase-admin');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'costurasanabeldata';

if (!admin.apps.length) {
  if (process.env.FIREBASE_ADMIN_PRIVATE_KEY && process.env.FIREBASE_ADMIN_CLIENT_EMAIL) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: projectId,
        clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY.replace(/\\n/g, '\n'),
      }),
    });
  } else {
    admin.initializeApp({ projectId });
  }
}

const db = admin.firestore();

async function run() {
  const usersSnap = await db.collection('users').where('isPremium', '==', true).get();
  
  let count = 0;

  for (const doc of usersSnap.docs) {
    const data = doc.data();
    if (!data.stripeSubscriptionId) continue;

    try {
      const sub = await stripe.subscriptions.retrieve(data.stripeSubscriptionId);
      if (sub.status === 'past_due') {
        await doc.ref.update({
          isPremium: false,
          updatedAt: new Date().toISOString()
        });
        count++;
        console.log(`Acceso revocado a: ${doc.id}`);
      }
    } catch (e) {
      // Ignorar
    }
  }

  console.log(`\n--- LIMPIEZA COMPLETADA ---`);
  console.log(`Se ha revocado el acceso a ${count} usuarios que estaban en past_due.`);
}

run().then(() => process.exit(0)).catch(console.error);
