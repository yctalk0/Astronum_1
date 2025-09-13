import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAnalytics } from "firebase/analytics";
import { initializeAppCheck, ReCaptchaV3Provider } from "firebase/app-check";

const firebaseConfig = {
  apiKey: "AIzaSyDSa_QjmUMio7QEu9j2qzAa40Kt3Q8zE7o",
  authDomain: "numero-9f5fa.firebaseapp.com",
  projectId: "numero-9f5fa",
  storageBucket: "numero-9f5fa.appspot.com",
  messagingSenderId: "693566231928",
  appId: "1:693566231928:web:13c97e5cd72c69d047248d",
  measurementId: "G-N2W90NXR4M"
};

function initializeFirebaseApp(): FirebaseApp {
  if (getApps().length > 0) {
    return getApp();
  }

  const app = initializeApp(firebaseConfig);

  if (typeof window !== 'undefined') {
    // Initialize Analytics only in the browser
    getAnalytics(app);
  }
  
  return app;
}

const app = initializeFirebaseApp();
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };
