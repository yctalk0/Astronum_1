// Give the service worker access to Firebase Messaging.
// Note that you can only use Firebase Messaging here, other Firebase libraries
// are not available in the service worker.
importScripts('https://www.gstatic.com/firebasejs/8.10.0/firebase-app.js');
importScripts('https://www.gstatic.com/firebasejs/8.10.0/firebase-messaging.js');

// Initialize the Firebase app in the service worker by passing in
// your app's Firebase config object.
// https://firebase.google.com/docs/web/setup#config-object
firebase.initializeApp({
  apiKey: "AIzaSyDSa_QjmUMio7QEu9j2qzAa40Kt3Q8zE7o",
  authDomain: "numero-9f5fa.firebaseapp.com",
  projectId: "numero-9f5fa",
  storageBucket: "numero-9f5fa.appspot.com",
  messagingSenderId: "693566231928",
  appId: "1:693566231928:web:13c97e5cd72c69d047248d",
  measurementId: "G-N2W90NXR4M"
});

// Retrieve an instance of Firebase Messaging so that it can handle background
// messages.
const messaging = firebase.messaging();
