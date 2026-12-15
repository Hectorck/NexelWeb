// Script para verificar blogs en Firestore usando Admin SDK
require('dotenv').config({ path: '.env.local' });
const admin = require('firebase-admin');

const serviceAccount = {
  type: "service_account",
  project_id: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID,
  private_key: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  client_email: process.env.FIREBASE_CLIENT_EMAIL,
  client_id: process.env.FIREBASE_CLIENT_ID,
  auth_uri: "https://accounts.google.com/o/oauth2/auth",
  token_uri: "https://oauth2.googleapis.com/token",
  auth_provider_x509_cert_url: "https://www.googleapis.com/oauth2/v1/certs",
  client_x509_cert_url: `https://www.googleapis.com/robot/v1/metadata/x509/${process.env.FIREBASE_CLIENT_EMAIL}`,
};

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

async function checkBlogs() {
  try {
    console.log('Verificando blogs en Firestore...');
    const snapshot = await db.collection('blogs').where('type', '==', 'blog').get();
    console.log('Blogs encontrados:', snapshot.size);

    if (snapshot.size === 0) {
      console.log('No hay blogs en la base de datos.');
    }

    snapshot.forEach(doc => {
      const data = doc.data();
      console.log(`\nID: ${doc.id}`);
      console.log(`Título: ${data.title}`);
      console.log(`Slug: ${data.slug}`);
      console.log(`Estado: ${data.status}`);
      console.log(`Destacado: ${data.featured}`);
      console.log(`Autor: ${data.author}`);
      console.log(`Creado: ${data.createdAt?.toDate()}`);
    });
  } catch (error) {
    console.error('Error:', error);
  }
}

checkBlogs();
