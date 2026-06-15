require('dotenv').config({ path: '.env.local' });
const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

// Initialize Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert({
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY.replace(/\\n/g, '\n'),
  })
});

const db = admin.firestore();

async function run() {
  try {
    const imagesDir = 'C:\\Users\\Pablo\\Desktop\\WEBS\\CosturasAnabel\\Img\\TUTORIALES\\nuevos\\PONCHO';
    const files = fs.readdirSync(imagesDir);
    
    console.log(`Using ${files.length} static images...`);
    const finalImages = [];
    
    for (const file of files) {
      // Use the static path from the Next.js public directory
      const url = `/Img/TUTORIALES/nuevos/PONCHO/${encodeURIComponent(file)}`;
      finalImages.push(url);
    }

    const coverImageUrl = finalImages[0] || '';
    const additionalImages = finalImages.slice(1);

    const productData = {
      title: 'Poncho',
      price: 0,
      description: 'Tutorial y patrón para hacer un precioso poncho.',
      category: 'tutorial',
      imageUrl: coverImageUrl,
      additionalImages: additionalImages,
      fileUrl: 'https://drive.google.com/file/d/1VoEGdzcQVsubXVKH15OnPpFI6oObWR1J/view?usp=drivesdk',
      videoUrls: ['https://youtu.be/ayRqKNb3V6U?is=LTxm8Q5V5WkdQqeW'],
      isClubIncluded: true,
      updatedAt: new Date(),
      createdAt: new Date()
    };

    console.log('Saving to Firestore...');
    const docRef = await db.collection('products').add(productData);
    console.log(`Successfully created product with ID: ${docRef.id}`);
    
  } catch (err) {
    console.error('Error:', err);
  }
}

run();
