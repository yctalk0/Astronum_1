// src/lib/firebaseAdmin.ts
import admin from 'firebase-admin';

// Check if the app is already initialized to prevent errors during hot reloading
if (!admin.apps.length) {
  try {
    console.log("Attempting to initialize Firebase Admin SDK...");

    const serviceAccountBase64 = process.env.FIREBASE_SERVICE_ACCOUNT_BASE64;
    const googleAppCredentialsPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;

    if (serviceAccountBase64) {
      console.log("Found FIREBASE_SERVICE_ACCOUNT_BASE64. Decoding and initializing...");
      const decodedServiceAccount = Buffer.from(serviceAccountBase64, 'base64').toString('utf-8');
      const serviceAccount = JSON.parse(decodedServiceAccount);
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        // If you use Realtime Database, uncomment and set your databaseURL
        // databaseURL: "https://your-project-id.firebaseio.com"
      });
      console.log('Firebase Admin SDK initialized successfully using Base64.');
    } else if (googleAppCredentialsPath) {
      console.log("Found GOOGLE_APPLICATION_CREDENTIALS. Initializing...");
      // For this to work, the GOOGLE_APPLICATION_CREDENTIALS environment variable
      // must point to the *actual path* of your serviceAccountKey.json file.
      // And the file must exist at that path during runtime (for API routes).
      admin.initializeApp({
        credential: admin.credential.applicationDefault(),
      });
      console.log('Firebase Admin SDK initialized successfully using GOOGLE_APPLICATION_CREDENTIALS.');
    } else {
      throw new Error('Firebase Admin SDK service account credentials are not available in environment variables (FIREBASE_SERVICE_ACCOUNT_BASE64 or GOOGLE_APPLICATION_CREDENTIALS).');
    }

  } catch (error: any) {
    console.error('Firebase Admin SDK initialization failed:', error.message);
    // During build, an unhandled error here will stop the build process.
    // It's important that this error is thrown so the build clearly fails if setup is incorrect.
    throw new Error(`Firebase Admin SDK initialization failed: ${error.message}`);
  }
} else {
  console.log("Firebase Admin SDK already initialized.");
}

export default admin;
export const auth = admin.auth();
export const db = admin.firestore();
