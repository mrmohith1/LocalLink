import { collection, getDocs } from 'firebase/firestore';
import { db } from './src/firebase.js';

async function checkDatabase() {
  console.log('Querying Firestore...');
  const snapshot = await getDocs(collection(db, 'users'));
  const allUsers = snapshot.docs.map(doc => ({
    id: doc.id,
    data: doc.data()
  }));
  console.log('--- ALL USERS IN FIRESTORE ---');
  console.log(JSON.stringify(allUsers, null, 2));
}

checkDatabase().catch(console.error);
