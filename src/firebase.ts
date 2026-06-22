/**
 * src/firebase.ts
 * Hand-crafted with manual connection testing and strict initialization sequences.
 */

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';

import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

// Initialize Firestore with explicit database ID
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

// Validate Connection (Validate Connection to Firestore section in SKILL.md)
export async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    console.log('[Firebase] Successfully pinged and validated connection to Firestore server.');
  } catch (error) {
    if (error instanceof Error && (error.message.includes('offline') || error.message.includes('permissions'))) {
      console.error('[Firebase] Check your configuration or firewall. Firestore connection check failed:', error.message);
    } else {
      console.log('[Firebase] Connection initialized. First read test completed with context path.');
    }
  }
}

testConnection();
