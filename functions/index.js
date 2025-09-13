const functions = require('firebase-functions');
const admin = require('firebase-admin');
admin.initializeApp();

exports.createPatientUser = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
  }

  const { email, password, name, phone, clinicId } = data;
  
  try {
    const userRecord = await admin.auth().createUser({
      email,
      password,
    });

    await admin.firestore().collection('users').doc(userRecord.uid).set({
      name,
      email,
      phone,
      clinicId,
      role: 'patient',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    return { uid: userRecord.uid };
  } catch (error) {
    throw new functions.https.HttpsError('internal', error.message);
  }
});
