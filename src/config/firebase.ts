import { initializeApp } from "firebase/app";
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from "firebase/firestore";
import { getAuth } from "firebase/auth";

type PublicFirebaseConfig = {
    VITE_FIREBASE_API_KEY?: string;
    VITE_FIREBASE_AUTH_DOMAIN?: string;
    VITE_FIREBASE_PROJECT_ID?: string;
    VITE_FIREBASE_STORAGE_BUCKET?: string;
    VITE_FIREBASE_MESSAGING_SENDER_ID?: string;
    VITE_FIREBASE_APP_ID?: string;
    VITE_FIREBASE_MEASUREMENT_ID?: string;
    VITE_CLOUDINARY_CLOUD_NAME?: string;
};

declare global {
    interface Window {
        __PORTFOLIO_CONFIG__?: PublicFirebaseConfig;
    }
}

// Cloudflare Workers can supply public Firebase settings at request time.
// Other hosts (Vercel, Cloudflare Pages, static hosts) keep using Vite's
// build-time environment values. Runtime values take precedence when present.
const runtimeConfig = typeof window !== "undefined" ? window.__PORTFOLIO_CONFIG__ : undefined;

const firebaseConfig = {
    apiKey: runtimeConfig?.VITE_FIREBASE_API_KEY || import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: runtimeConfig?.VITE_FIREBASE_AUTH_DOMAIN || import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: runtimeConfig?.VITE_FIREBASE_PROJECT_ID || import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: runtimeConfig?.VITE_FIREBASE_STORAGE_BUCKET || import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: runtimeConfig?.VITE_FIREBASE_MESSAGING_SENDER_ID || import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: runtimeConfig?.VITE_FIREBASE_APP_ID || import.meta.env.VITE_FIREBASE_APP_ID,
    measurementId: runtimeConfig?.VITE_FIREBASE_MEASUREMENT_ID || import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

// Fail early with a clear configuration error rather than an opaque Firebase error.
const requiredFirebaseFields = ["apiKey", "authDomain", "projectId", "appId"] as const;
const missingFirebaseFields = requiredFirebaseFields.filter((key) => !firebaseConfig[key]);

if (missingFirebaseFields.length > 0) {
    throw new Error(
        `Firebase configuration is incomplete. Missing: ${missingFirebaseFields.join(", ")}. ` +
        "Set the VITE_FIREBASE_* values in the hosting runtime or build environment.",
    );
}

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Enable IndexedDB offline persistence so repeat visits load from cache instantly
// (multi-tab manager allows the cache to be shared across browser tabs)
export const db = initializeFirestore(app, {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
});
export const auth = getAuth(app);

// Cloudinary's cloud name is a public identifier used by unsigned browser uploads.
// Private API keys and signing secrets must never be exposed to this client bundle.
export const cloudinaryCloudName =
    runtimeConfig?.VITE_CLOUDINARY_CLOUD_NAME || import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || '';
