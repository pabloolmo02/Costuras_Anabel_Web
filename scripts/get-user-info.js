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

const auth = admin.auth();

async function getUserInfo() {
  const email = 'unpezensal@gmail.com';
  console.log(`Extrayendo datos de: ${email} ...\n`);
  
  try {
    const userRecord = await auth.getUserByEmail(email);
    console.log(`UID: ${userRecord.uid}`);
    console.log(`Nombre: ${userRecord.displayName || 'No especificado'}`);
    console.log(`Email verificado: ${userRecord.emailVerified}`);
    console.log(`Número de teléfono: ${userRecord.phoneNumber || 'No especificado'}`);
    console.log(`Fecha de creación: ${userRecord.metadata.creationTime}`);
    console.log(`Último inicio de sesión: ${userRecord.metadata.lastSignInTime}`);
    
    console.log(`\nMétodos de inicio de sesión usados (Provider Data):`);
    userRecord.providerData.forEach(provider => {
      console.log(` - Proveedor: ${provider.providerId}`);
      console.log(`   Nombre: ${provider.displayName}`);
      console.log(`   Email: ${provider.email}`);
    });

  } catch (e) {
    console.error('Error:', e);
  }
}

getUserInfo().then(() => process.exit(0)).catch(console.error);
