// src/firebase.js
import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database"; 
import { getAuth, signInAnonymously } from "firebase/auth";

const firebaseConfig = {
  apiKey: "*****************************************",
  authDomain: "esp32-ba834.firebaseapp.com",
  databaseURL: "https://esp32-ba834-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "esp32-ba834",
  storageBucket: "esp32-ba834.firebasestorage.app",
  messagingSenderId: "519251280657",
  appId: "1:519251280657:web:cffdeea5040badb5c702b0"
};

// Initialize Firebase once
const app = initializeApp(firebaseConfig);

// Initialize and Export Services
export const database = getDatabase(app);
export const auth = getAuth(app);
export { signInAnonymously };

export default app;
