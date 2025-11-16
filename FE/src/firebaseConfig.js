import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBcGkxBV5d9lA-ASyanAYnslljnU94yMhQ",
  authDomain: "uit-22521237.firebaseapp.com",
  projectId: "uit-22521237",
  storageBucket: "uit-22521237.appspot.com",
  messagingSenderId: "185499954046",
  appId: "1:185499954046:android:04c433fce9996b1c14a12f",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
