import * as admin from 'firebase-admin';
import { getFunctions } from 'firebase-admin/functions';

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
      // The serviceAccountKey.json file is expected to be in the project root
      serviceAccount = require(process.cwd() + '/serviceAccountKey.json');
    } catch (e) {
      console.error(
        'serviceAccountKey.json not found and SERVICE_ACCOUNT_KEY not provided.',
        e,
      );
    }
  }

  if (serviceAccount) {
    return admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
  } else {
    // Throw an error to prevent the app from running without proper authentication
    throw new Error(
      'Firebase Admin SDK initialization failed: Service account credentials are not available.',
    );
  }
};

const app = initializeFirebaseAdmin();
const db = admin.firestore();
const auth = admin.auth();
const messaging = admin.messaging();
const taskQueue = getFunctions().taskQueue('sendNotification');

export { app, db, auth, messaging, taskQueue };
