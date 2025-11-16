const admin = require("firebase-admin");
const serviceAccount = require("../secrets/uit-22521237-firebase-adminsdk-fbsvc-174103db25.json"); // tải từ Firebase Console

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

module.exports = admin;
