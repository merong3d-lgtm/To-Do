import { initializeApp, getApps } from "firebase/app"
import { getFirestore } from "firebase/firestore"

const firebaseConfig = {
  apiKey: "AIzaSyD5EHToFIUKGr2CVegOGExAcSiGq-3o7tY",
  authDomain: "to-do-460de.firebaseapp.com",
  projectId: "to-do-460de",
  storageBucket: "to-do-460de.firebasestorage.app",
  messagingSenderId: "1062512154735",
  appId: "1:1062512154735:web:ac7145588a7abd4806959a",
}

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0]
export const db = getFirestore(app)
