import admin from 'firebase-admin'

// When deployed to Cloud Run, initializeApp() automatically uses default credentials
// For local development, ensure GOOGLE_APPLICATION_CREDENTIALS is set, 
// or it will fall back to default project settings if configured.
admin.initializeApp()

export const db = admin.firestore()
export default admin
