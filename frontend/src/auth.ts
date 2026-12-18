import { initializeApp } from "firebase/app";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
  sendPasswordResetEmail,
  type User,
} from "firebase/auth";
import { useEffect, useState } from "react";
const app = initializeApp({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
});
export const auth = getAuth(app);
export function useIdentity() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(
    () =>
      onAuthStateChanged(auth, (user) => {
        setUser(user);
        setLoading(false);
      }),
    [],
  );
  return { user, loading };
}
export async function enter(email: string, password: string, name?: string) {
  if (name !== undefined) {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(result.user, { displayName: name.trim().slice(0, 60) });
  } else await signInWithEmailAndPassword(auth, email, password);
}
export const leave = () => signOut(auth);
export const recover = (email: string) => sendPasswordResetEmail(auth, email);
export function authMessage(error: unknown) {
  const code = (error as { code?: string })?.code;
  if (code === "auth/email-already-in-use")
    return "This email already has an account. Sign in instead.";
  if (
    code === "auth/invalid-credential" ||
    code === "auth/wrong-password" ||
    code === "auth/user-not-found"
  )
    return "The email or password is incorrect. Please try again.";
  if (code === "auth/weak-password")
    return "Choose a stronger password with at least 12 characters.";
  if (code === "auth/too-many-requests")
    return "Too many attempts. Please wait a moment and try again.";
  return "We couldn’t complete sign-in. Check your connection and try again.";
}
