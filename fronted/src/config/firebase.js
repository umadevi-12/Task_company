// src/config/firebase.js
// Import the functions you need from the SDKs
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDh9dqR5bEU9KcUXoDDr4bCYQEsTgdbimE",
  authDomain: "splitwise-style.firebaseapp.com",
  databaseURL: "https://splitwise-style-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "splitwise-style",
  storageBucket: "splitwise-style.appspot.com",
  messagingSenderId: "83584943666",
  appId: "1:83584943666:web:af0a508fae49463e059e2b",
  measurementId: "G-Q99YP2ZE1J"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

// Firebase Auth
const auth = getAuth(app);

// Google Auth Provider
const googleProvider = new GoogleAuthProvider();

export { auth, googleProvider, analytics };
