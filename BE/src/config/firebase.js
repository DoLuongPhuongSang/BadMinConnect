const admin = require("firebase-admin");

const initializeFirebase = () => {
  if (!admin.apps.length) {
    const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT
      ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
      : null;

    if (serviceAccount) {
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });
    } else {
      admin.initializeApp({
        projectId: process.env.FIREBASE_PROJECT_ID,
      });
    }
  }

  return admin;
};

const verifyFirebaseToken = async (idToken) => {
  try {
    const firebaseAdmin = initializeFirebase();
    const decodedToken = await firebaseAdmin.auth().verifyIdToken(idToken);
    return decodedToken;
  } catch (error) {
    console.error("Firebase token verification error:", error);
    throw new Error("Invalid Firebase token");
  }
};

module.exports = {
  initializeFirebase,
  verifyFirebaseToken,
};
