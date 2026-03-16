// firebase.js
import { initializeApp, getApps, getApp } from "firebase/app";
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
  databaseURL:
    "https://pnvcapp-f7809-default-rtdb.asia-southeast1.firebasedatabase.app",
};

// Prevent Firebase from initializing multiple times
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const realtimeDB = getDatabase(app);

export default app;