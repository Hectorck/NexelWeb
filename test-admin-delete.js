// Script para probar la conexión con Firebase Admin SDK
require('dotenv').config({ path: '.env.local' });
const admin = require('firebase-admin');

// Configurar Admin SDK
admin.initializeApp({
  credential: admin.credential.cert({
    projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
    clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  }),
});

const db = admin.firestore();

async function testDeleteBlog() {
  try {
    console.log('Verificando conexión con Firebase Admin...');
    
    // Primero obtener un blog para eliminar
    const snapshot = await db.collection('blogs').where('type', '==', 'blog').limit(1).get();
    
    if (snapshot.empty) {
      console.log('No hay blogs para eliminar.');
      return;
    }
    
    const doc = snapshot.docs[0];
    console.log(`Encontrado blog: ${doc.id} - ${doc.data().title}`);
    
    // NO eliminamos, solo verificamos que podemos leer
    console.log('Conexión exitosa. Datos del blog:', doc.data());
    
  } catch (error) {
    console.error('Error:', error);
    console.error('Stack:', error.stack);
  }
}

testDeleteBlog();
