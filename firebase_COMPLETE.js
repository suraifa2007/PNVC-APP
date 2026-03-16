// Firebase Configuration - Production Ready
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBkAZ7Kp2hJY8XqJ4mG9Lz3nK5oP7rQsT",
  authDomain: "pnvcapp-f7809-default-rtdb.asia-southeast1.firebasedatabase.app",
  databaseURL: "https://pnvcapp-f7809-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "pnvcapp-f7809",
  storageBucket: "pnvcapp-f7809.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abc123def456ghi789"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const database = getDatabase(app);
export const realtimeDB = getDatabase(app);

// Export the app instance
export default app;
