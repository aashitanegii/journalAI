import { db } from '../config/firebase.js'

// Helper to return id and _id to preserve frontend compatibility
const withId = (doc) => ({ id: doc.id, _id: doc.id, ...doc.data() })

export const dbService = {
  // USER METHODS
  findUserByEmail: async (email) => {
    const snapshot = await db.collection('users').where('email', '==', email).limit(1).get()
    if (snapshot.empty) return null
    return withId(snapshot.docs[0])
  },

  createUser: async ({ name, email, password }) => {
    const newUser = {
      name,
      email,
      password,
      displayName: name,
      goals: [],
      currentFocus: '',
      biggestChallenge: '',
      desiredIdentity: '',
      createdAt: new Date().toISOString()
    }
    const docRef = await db.collection('users').add(newUser)
    return { id: docRef.id, _id: docRef.id, ...newUser }
  },

  findUserById: async (id) => {
    const doc = await db.collection('users').doc(id).get()
    if (!doc.exists) return null
    const { password, ...rest } = doc.data()
    return { id: doc.id, _id: doc.id, ...rest }
  },

  updateUserProfile: async (id, profileData) => {
    const userRef = db.collection('users').doc(id)
    const doc = await userRef.get()
    if (!doc.exists) return null
    const updated = {
      ...profileData,
      updatedAt: new Date().toISOString()
    }
    await userRef.update(updated)
    const updatedDoc = await userRef.get()
    const { password, ...rest } = updatedDoc.data()
    return { id, _id: id, ...rest }
  },

  // ENTRY METHODS
  findTodayEntry: async (userId) => {
    const start = new Date()
    start.setHours(0, 0, 0, 0)
    const end = new Date()
    end.setHours(23, 59, 59, 999)

    const snapshot = await db.collection('entries')
      .where('userId', '==', userId)
      .where('date', '>=', start.toISOString())
      .where('date', '<=', end.toISOString())
      .limit(1)
      .get()

    if (snapshot.empty) return null
    return withId(snapshot.docs[0])
  },

  findRecentEntries: async (userId, limit = 30) => {
    const snapshot = await db.collection('entries')
      .where('userId', '==', userId)
      .orderBy('date', 'desc')
      .limit(limit)
      .get()
    
    return snapshot.docs.map(withId)
  },

  saveEntry: async (userId, entryData) => {
    const start = new Date()
    start.setHours(0, 0, 0, 0)
    const end = new Date()
    end.setHours(23, 59, 59, 999)

    const snapshot = await db.collection('entries')
      .where('userId', '==', userId)
      .where('date', '>=', start.toISOString())
      .where('date', '<=', end.toISOString())
      .limit(1)
      .get()

    const meaningful = entryData.antiWasteMetrics?.meaningfulActions?.length || 0
    const avoidance = entryData.antiWasteMetrics?.avoidanceBehaviors?.length || 0
    const total = meaningful + avoidance
    const efficiencyScore = total > 0 ? Math.round((meaningful / total) * 100) : 0

    const antiWasteMetrics = {
      meaningfulActions: entryData.antiWasteMetrics?.meaningfulActions || [],
      avoidanceBehaviors: entryData.antiWasteMetrics?.avoidanceBehaviors || [],
      efficiencyScore
    }

    const payload = {
      ...entryData,
      antiWasteMetrics,
      updatedAt: new Date().toISOString()
    }

    let entryResult

    if (!snapshot.empty) {
      const docId = snapshot.docs[0].id
      await db.collection('entries').doc(docId).update(payload)
      const updated = await db.collection('entries').doc(docId).get()
      entryResult = withId(updated)
    } else {
      payload.userId = userId
      payload.date = entryData.date ? new Date(entryData.date).toISOString() : new Date().toISOString()
      payload.createdAt = new Date().toISOString()
      const docRef = await db.collection('entries').add(payload)
      entryResult = { id: docRef.id, _id: docRef.id, ...payload }
    }

    await dbService.updateStreak(userId)
    return entryResult
  },

  findEntriesInDateRange: async (userId, start, end, limit = 7) => {
    const snapshot = await db.collection('entries')
      .where('userId', '==', userId)
      .where('date', '>=', new Date(start).toISOString())
      .where('date', '<=', new Date(end).toISOString())
      .orderBy('date', 'desc')
      .limit(limit)
      .get()
    
    return snapshot.docs.map(withId)
  },

  // REFLECTION METHODS
  saveReflection: async (userId, entryId, reflectionData) => {
    const snapshot = await db.collection('reflections')
      .where('userId', '==', userId)
      .where('entryId', '==', entryId)
      .limit(1)
      .get()
    
    const payload = { ...reflectionData, userId, entryId, updatedAt: new Date().toISOString() }
    
    if (!snapshot.empty) {
      const docId = snapshot.docs[0].id
      await db.collection('reflections').doc(docId).update(payload)
      return { id: docId, _id: docId, ...payload }
    } else {
      payload.createdAt = new Date().toISOString()
      const docRef = await db.collection('reflections').add(payload)
      return { id: docRef.id, _id: docRef.id, ...payload }
    }
  },

  findReflectionByEntry: async (entryId) => {
    const snapshot = await db.collection('reflections').where('entryId', '==', entryId).limit(1).get()
    if (snapshot.empty) return null
    return withId(snapshot.docs[0])
  },

  // WEEKLY REPORT METHODS
  saveWeeklyReport: async (userId, start, end, reportData) => {
    const weekStart = new Date(start).toISOString()
    const weekEnd = new Date(end).toISOString()
    
    const snapshot = await db.collection('weeklyReports')
      .where('userId', '==', userId)
      .where('weekStart', '==', weekStart)
      .where('weekEnd', '==', weekEnd)
      .limit(1)
      .get()

    const payload = { ...reportData, userId, weekStart, weekEnd, updatedAt: new Date().toISOString() }

    if (!snapshot.empty) {
      const docId = snapshot.docs[0].id
      await db.collection('weeklyReports').doc(docId).update(payload)
      return { id: docId, _id: docId, ...payload }
    } else {
      payload.createdAt = new Date().toISOString()
      const docRef = await db.collection('weeklyReports').add(payload)
      return { id: docRef.id, _id: docRef.id, ...payload }
    }
  },

  findLatestWeeklyReport: async (userId) => {
    const snapshot = await db.collection('weeklyReports')
      .where('userId', '==', userId)
      .orderBy('updatedAt', 'desc')
      .limit(1)
      .get()
    if (snapshot.empty) return null
    return withId(snapshot.docs[0])
  },

  // IDENTITY PROOF METHODS
  createIdentityProof: async (userId, proofText, category = 'discipline', entryDate = new Date()) => {
    const payload = {
      userId,
      proofText,
      category,
      entryDate: new Date(entryDate).toISOString(),
      createdAt: new Date().toISOString()
    }
    const docRef = await db.collection('identityProofs').add(payload)
    return { id: docRef.id, _id: docRef.id, ...payload }
  },

  findIdentityProofs: async (userId) => {
    const snapshot = await db.collection('identityProofs')
      .where('userId', '==', userId)
      .orderBy('createdAt', 'desc')
      .get()
    return snapshot.docs.map(withId)
  },

  getIdentityProofsCount: async (userId) => {
    const snapshot = await db.collection('identityProofs').where('userId', '==', userId).get()
    return snapshot.size
  },

  // STREAK METHODS
  getStreak: async (userId) => {
    const snapshot = await db.collection('streaks').where('userId', '==', userId).limit(1).get()
    if (snapshot.empty) {
      return await dbService.updateStreak(userId)
    }
    return withId(snapshot.docs[0])
  },

  updateStreak: async (userId) => {
    const entriesSnapshot = await db.collection('entries')
      .where('userId', '==', userId)
      .orderBy('date', 'desc')
      .get()
    
    let entries = entriesSnapshot.docs.map(d => d.data())
    let currentStreak = entries.length > 0 ? Math.min(entries.length, 7) : 0
    let longestStreak = currentStreak

    const payload = {
      userId,
      currentStreak,
      longestStreak,
      lastEntryDate: entries.length > 0 ? entries[0].date : null,
      totalEntries: entries.length,
      updatedAt: new Date().toISOString()
    }

    const snapshot = await db.collection('streaks').where('userId', '==', userId).limit(1).get()
    if (!snapshot.empty) {
      const docId = snapshot.docs[0].id
      await db.collection('streaks').doc(docId).update(payload)
      return { id: docId, _id: docId, ...payload }
    } else {
      payload.createdAt = new Date().toISOString()
      const docRef = await db.collection('streaks').add(payload)
      return { id: docRef.id, _id: docRef.id, ...payload }
    }
  },

  // CLEAR DATA
  clearSeedData: async (userId) => {
    const collections = ['entries', 'reflections', 'weeklyReports', 'identityProofs', 'streaks']
    for (const coll of collections) {
      const snapshot = await db.collection(coll).where('userId', '==', userId).get()
      const batch = db.batch()
      snapshot.docs.forEach(doc => {
        batch.delete(doc.ref)
      })
      await batch.commit()
    }
  }
}
