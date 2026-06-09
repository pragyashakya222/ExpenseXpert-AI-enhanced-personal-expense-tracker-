// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { Firestore, getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCueBYJ5VoSZwH7LiWzHOwoc1n6gBS3a0E",
  authDomain: "expensexpert-3cc27.firebaseapp.com",
  projectId: "expensexpert-3cc27",
  storageBucket: "expensexpert-3cc27.firebasestorage.app",
  messagingSenderId: "392665440669",
  appId: "1:392665440669:web:3693a565c21f228cf54f74",
  measurementId: "G-6FJ7QSDCCS"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db= getFirestore(app);
