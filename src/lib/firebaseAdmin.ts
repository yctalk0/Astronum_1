'use server';
import admin from 'firebase-admin';
import { readFileSync } from 'fs';
import path from 'path';

const initializeFirebaseAdmin = () => {
    if (admin.apps.length > 0) {
        return admin.app();
    }

    let serviceAccount: any = undefined;
    
    // First, try to get from environment variable
    if (process.env.SERVICE_ACCOUNT_KEY) {
      try {
        serviceAccount = JSON.parse(process.env.SERVICE_ACCOUNT_KEY);
      } catch (err) {
        console.error('Failed to parse SERVICE_ACCOUNT_KEY env var', err);
      }
    } 
    // Fallback to local file if env var not present/valid
    else {
      try {
        const keyPath = path.resolve(process.cwd(), 'serviceAccountKey.json');
        serviceAccount = JSON.parse(readFileSync(keyPath, 'utf8'));
      } catch (e) {
        console.error('serviceAccountKey.json not found and SERVICE_ACCOUNT_KEY not provided.', e);
      }
    }

    if (serviceAccount) {
      return admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });
    } else {
      console.warn('Firebase Admin SDK not initialized due to missing credentials. Admin operations will fail.');
      // Return a default app instance if no credentials, which allows some code to run without crashing
      return admin.initializeApp();
    }
};

const app = initializeFirebaseAdmin();
const db = admin.firestore();
const auth = admin.auth();

export { app, db, auth };
