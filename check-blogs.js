// Script para verificar blogs en Firestore
require('dotenv').config({ path: '.env.local' });
const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs, query, where } = require('firebase/firestore');

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function checkBlogs() {
  try {
    console.log('Verificando blogs en Firestore...');
    const q = query(collection(db, 'blogs'), where('type', '==', 'blog'));
    const snapshot = await getDocs(q);
    console.log('Blogs encontrados:', snapshot.size);

    snapshot.docs.forEach(doc => {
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
