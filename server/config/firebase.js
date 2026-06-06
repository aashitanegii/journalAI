import admin from 'firebase-admin'

if (!admin.apps.length) {
  // When deployed to Cloud Run, initializeApp() automatically uses default credentials
  admin.initializeApp()
}

const db = admin.firestore()

export { db }
export default admin
