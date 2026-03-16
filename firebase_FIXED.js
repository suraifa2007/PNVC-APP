// Firebase Configuration - Production Ready
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getDatabase } from "firebase/database";

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCSzT5Rio5QDGmARGUoA-GxEQGZzzdB3mQ",
  authDomain: "pnvcapp-f7809.firebaseapp.com",
  projectId: "pnvcapp-f7809",
  storageBucket: "pnvcapp-f7809.firebasestorage.app",
  messagingSenderId: "200208558636",
  appId: "1:200208558636:web:86901e13acec5dd5ae7f89",
  databaseURL: "https://pnvcapp-f7809-default-rtdb.asia-southeast1.firebasedatabase.app",
};

// Initialize Firebase - Only once
let app;
try {
  app = initializeApp(firebaseConfig);
} catch (error) {
  if (error.code === 'app/duplicate-app') {
    // App already initialized, get the existing app
    app = initializeApp(firebaseConfig, 'secondary');
  } else {
    console.error('Firebase initialization error:', error);
    throw error;
  }
}

// Initialize Firebase services - Only once
export const auth = getAuth(app);
export const db = getFirestore(app);
export const realtimeDB = getDatabase(app);

// Export the app instance
export default app;
