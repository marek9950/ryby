import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAnalytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyAvLoOKB2fOqqWE40WBG-YjhfMwY6zOzoc",
    authDomain: "ryby-2731b.firebaseapp.com",
    projectId: "ryby-2731b",
    storageBucket: "ryby-2731b.firebasestorage.app",
    messagingSenderId: "929459234781",
    appId: "1:929459234781:web:e98c5fe1615729072d7834",
    measurementId: "G-34LFB1P9JG"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

// Initialize Services
const db = getFirestore(app);
const storage = getStorage(app);

export { db, storage, analytics };
