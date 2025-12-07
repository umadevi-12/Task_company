// src/services/auth.js
import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "../config/firebase";

// Google login function
export const loginWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const credential = googleProvider.credentialFromResult(result);
    const token = result.user.accessToken;
    const user = result.user;

    // Store Firebase token in localStorage for backend
    const idToken = await user.getIdToken();
    localStorage.setItem("firebaseToken", idToken);

    return user;
  } catch (error) {
    console.error("Google login error:", error);
    throw error;
  }
};
