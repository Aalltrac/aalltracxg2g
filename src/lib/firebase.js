import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Firebase web config is public by design — access is controlled by Firestore rules (see /firestore.rules).
const firebaseConfig = {
  apiKey: "AIzaSyAcslBOI44My6NujI3VoDyteWB94vLadg8",
  authDomain: "aalltrac-4c97b.firebaseapp.com",
  projectId: "aalltrac-4c97b",
  storageBucket: "aalltrac-4c97b.firebasestorage.app",
  messagingSenderId: "368653166881",
  appId: "1:368653166881:web:0c190e36847f72a07c7660",
  measurementId: "G-YZPV87LJ61",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export default app;
