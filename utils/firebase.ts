import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBX41CikMjsWHDVInJqhDuslxU1a7dN93c",
  authDomain: "client-dashboard-samixism.firebaseapp.com",
  projectId: "client-dashboard-samixism",
  storageBucket: "client-dashboard-samixism.firebasestorage.app",
  messagingSenderId: "804073813616",
  appId: "1:804073813616:web:402159dab93c7c59d1a6b5",
  measurementId: "G-ZXLDDC29PB"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

export { db, auth };