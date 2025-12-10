// Import Firebase SDK
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

// Your Firebase config (Replace with your actual credentials)
const firebaseConfig = {
  apiKey: "AIzaSyD4udrKp8eiQ0BUnpse5owm8VhJqzJOrvc",
  authDomain: "fcbday-fdcbb.firebaseapp.com",
  projectId: "fcbday-fdcbb",
  storageBucket: "fcbday-fdcbb.appspot.com",
  messagingSenderId: "749012845562",
  appId: "1:749012845562:web:c6d3d1d986343858fada43",
};

// Initialize Firebase app
const app = initializeApp(firebaseConfig);

// Initialize services
const firestore = getFirestore(app);
const auth = getAuth(app);
const storage = getStorage(app);

// Export services
export { app, firestore, auth, storage };
