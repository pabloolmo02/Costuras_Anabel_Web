require('dotenv').config({ path: '.env.local' });
require('dotenv').config({ path: '.env' });
const admin = require('firebase-admin');

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY ? process.env.FIREBASE_ADMIN_PRIVATE_KEY.replace(/\\n/g, '\n') : undefined,
    })
  });
}

const db = admin.firestore();
const auth = admin.auth();

async function checkFirebase() {
  const email = 'unpezensal@gmail.com';
  console.log(`Buscando en Firebase a: ${email}`);
  
  try {
    const userRecord = await auth.getUserByEmail(email);
    console.log(`\nUsuario Auth encontrado:`);
    console.log(`UID: ${userRecord.uid}`);
    console.log(`Nombre: ${userRecord.displayName}`);
    
    const doc = await db.collection('users').doc(userRecord.uid).get();
    if (doc.exists) {
      const data = doc.data();
      console.log(`\nDocumento Firestore:`);
      console.log(`isPremium: ${data.isPremium}`);
      console.log(`stripeCustomerId: ${data.stripeCustomerId}`);
      console.log(`stripeSubscriptionId: ${data.stripeSubscriptionId}`);
    } else {
      console.log(`No hay documento en Firestore para el UID ${userRecord.uid}`);
    }
  } catch (e) {
    if (e.code === 'auth/user-not-found') {
      console.log('\nNo se encontró el usuario en Auth con el email exacto.');
      
      // Intentar listar usuarios y buscar si hay algo parecido
      const listUsersResult = await auth.listUsers(1000);
      listUsersResult.users.forEach((userRecord) => {
        if (userRecord.email && userRecord.email.includes('pezensal')) {
          console.log(`\n¿Quizás quisiste decir?: ${userRecord.email} (Nombre: ${userRecord.displayName})`);
        }
      });
      
    } else {
      console.error(e);
    }
  }
}

checkFirebase().then(() => process.exit(0)).catch(console.error);
