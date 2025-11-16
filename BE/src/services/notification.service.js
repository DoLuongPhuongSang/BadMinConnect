const admin = require("firebase-admin");
const serviceAccount = require("../../src/secrets/uit-22521237-firebase-adminsdk-fbsvc-174103db25.json");

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

exports.pushNotification = async (token, title, body) => {
  try {
    await admin.messaging().send({
      token,
      notification: { title, body },
    });

    console.log("FCM Delivered:", title);
  } catch (err) {
    console.error("FCM error:", err);
  }
};
