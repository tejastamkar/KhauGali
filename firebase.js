import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import {
  initializeAuth,
  getAuth,
  getReactNativePersistence,
} from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Firebase web config. These values are public identifiers, not secrets;
// access is controlled by Firestore security rules and Auth settings.
const firebaseConfig = {
  apiKey: "AIzaSyA-JvJBWay5kd1n37M-QDN9auNERM6kq84",
  authDomain: "test-5320e.firebaseapp.com",
  projectId: "test-5320e",
  storageBucket: "test-5320e.appspot.com",
  messagingSenderId: "237350316327",
  appId: "1:237350316327:web:5dd892a471c5ef1324e102",
  measurementId: "G-43ZWXVDQ8Z",
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

function createAuth() {
  try {
    return initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch {
    // Fast Refresh re-runs this module; auth is already initialized then.
    return getAuth(app);
  }
}

export const db = getFirestore(app);
export const auth = createAuth();
