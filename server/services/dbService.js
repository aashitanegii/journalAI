import fs from 'fs'
import path from 'path'
import { db } from '../config/firebase.js'

const DATA_DIR = path.resolve('server/data')

// Ensure directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true })
}

const USERS_FILE = path.join(DATA_DIR, 'users.json')
const ENTRIES_FILE = path.join(DATA_DIR, 'entries.json')
const REFLECTIONS_FILE = path.join(DATA_DIR, 'reflections.json')
const REPORTS_FILE = path.join(DATA_DIR, 'weekly_reports.json')
const PROOFS_FILE = path.join(DATA_DIR, 'identity_proofs.json')
const STREAKS_FILE = path.join(DATA_DIR, 'streaks.json')

const readJson = (file) => {
  if (!fs.existsSync(file)) return []
  try {
    const raw = fs.readFileSync(file, 'utf8')
    return JSON.parse(raw || '[]')
  } catch (err) {
    return []
  }
}

const writeJson = (file, data) => {
  fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8')
}

const toObj = (doc) => {
  if (!doc.exists) return null
  const data = doc.data()
  // Convert Firestore Timestamps to Dates
  Object.keys(data).forEach(key => {
    if (data[key] && typeof data[key].toDate === 'function') {
      data[key] = data[key].toDate()
    } else if (data[key] && typeof data[key] === 'object') {
      // Handle nested objects (like narrativeChamber)
      Object.keys(data[key]).forEach(subKey => {
        if (data[key][subKey] && typeof data[key][subKey].toDate === 'function') {
          data[key][subKey] = data[key][subKey].toDate()
        }
      })
    }
  })
  return { id: doc.id, _id: doc.id, ...data }
}

export const dbService = {
  // USER METHODS
  findUserByEmail: async (email) => {
    try {
      const snapshot = await db.collection('users').where('email', '==', email).limit(1).get()
      if (snapshot.empty) return null
      return toObj(snapshot.docs[0])
    } catch (err) {
      console.warn('[Firestore] Error finding user by email, falling back to JSON:', err.message)
      const users = readJson(USERS_FILE)
      return users.find(u => u.email === email) || null
    }
  },

  createUser: async ({ name, email, password }) => {
    const isDemo = email === 'demo@havendew.com'
    const newUser = {
      name,
      email,
      password,
      displayName: isDemo ? 'Demo User' : name,
      goals: isDemo ? ['Explore Havendew'] : [],
      currentFocus: isDemo ? 'Checking out the app features' : '',
      biggestChallenge: isDemo ? 'Finding a quiet moment' : '',
      desiredIdentity: isDemo ? 'A mindful observer' : '',
      createdAt: new Date(),
      updatedAt: new Date()
    }

    try {
      const docRef = await db.collection('users').add(newUser)
      return { id: docRef.id, _id: docRef.id, ...newUser }
    } catch (err) {
      console.warn('[Firestore] Error creating user, falling back to JSON:', err.message)
      const users = readJson(USERS_FILE)
      const jsonUser = {
        id: Math.random().toString(36).substr(2, 9),
        _id: Math.random().toString(36).substr(2, 9),
        ...newUser,
        createdAt: newUser.createdAt.toISOString(),
        updatedAt: newUser.updatedAt.toISOString()
      }
      users.push(jsonUser)
      writeJson(USERS_FILE, users)
      return jsonUser
    }
  },

  findUserById: async (id) => {
    try {
      const doc = await db.collection('users').doc(id).get()
      if (!doc.exists) return null
      const user = toObj(doc)
      if (user) delete user.password
      return user
    } catch (err) {
      console.warn('[Firestore] Error finding user by ID, falling back to JSON:', err.message)
      const users = readJson(USERS_FILE)
      const user = users.find(u => u._id === id || u.id === id)
      if (!user) return null
      const { password, ...rest } = user
      return rest
    }
  },

  updateUserProfile: async (id, profileData) => {
    try {
      const update = { ...profileData, updatedAt: new Date() }
      await db.collection('users').doc(id).update(update)
      const doc = await db.collection('users').doc(id).get()
      const user = toObj(doc)
      if (user) delete user.password
      return user
    } catch (err) {
      console.warn('[Firestore] Error updating user profile, falling back to JSON:', err.message)
      const users = readJson(USERS_FILE)
      const idx = users.findIndex(u => u._id === id || u.id === id)
      if (idx === -1) return null
      const updated = {
        ...users[idx],
        ...profileData,
        updatedAt: new Date().toISOString()
      }
      users[idx] = updated
      writeJson(USERS_FILE, users)
      const { password, ...rest } = updated
      return rest
    }
  },

  // ENTRY METHODS
  findTodayEntry: async (userId) => {
    const start = new Date()
    start.setHours(0, 0, 0, 0)
    const end = new Date()
    end.setHours(23, 59, 59, 999)

    try {
      const snapshot = await db.collection('entries')
        .where('userId', '==', userId)
        .where('date', '>=', start)
        .where('date', '<=', end)
        .limit(1)
        .get()
      
      if (snapshot.empty) return null
      return toObj(snapshot.docs[0])
    } catch (err) {
      console.warn('[Firestore] Error finding today entry, falling back to JSON:', err.message)
      const entries = readJson(ENTRIES_FILE)
      return entries.find(e => {
        const matchUser = e.userId === userId.toString()
        const d = new Date(e.date)
        const matchDate = d >= start && d <= end
        return matchUser && matchDate
      }) || null
    }
  },

  findRecentEntries: async (userId, limit = 30) => {
    try {
      const snapshot = await db.collection('entries')
        .where('userId', '==', userId)
        .orderBy('date', 'desc')
        .limit(limit)
        .get()
      
      return snapshot.docs.map(doc => toObj(doc))
    } catch (err) {
      console.warn('[Firestore] Error finding recent entries, falling back to JSON:', err.message)
      const entries = readJson(ENTRIES_FILE)
      return entries
        .filter(e => e.userId === userId.toString())
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, limit)
    }
  },

  saveEntry: async (userId, entryData) => {
    const start = new Date()
    start.setHours(0, 0, 0, 0)
    const end = new Date()
    end.setHours(23, 59, 59, 999)

    // Compute efficiencyScore
    const meaningful = entryData.antiWasteMetrics?.meaningfulActions?.length || 0
    const avoidance = entryData.antiWasteMetrics?.avoidanceBehaviors?.length || 0
    const total = meaningful + avoidance
    const efficiencyScore = total > 0 ? Math.round((meaningful / total) * 100) : 0

    const antiWasteMetrics = {
      meaningfulActions: entryData.antiWasteMetrics?.meaningfulActions || [],
      avoidanceBehaviors: entryData.antiWasteMetrics?.avoidanceBehaviors || [],
      efficiencyScore
    }

    try {
      const snapshot = await db.collection('entries')
        .where('userId', '==', userId)
        .where('date', '>=', start)
        .where('date', '<=', end)
        .limit(1)
        .get()

      let entryResult
      const dataToSave = {
        ...entryData,
        userId,
        antiWasteMetrics,
        date: entryData.date ? new Date(entryData.date) : new Date(),
        updatedAt: new Date()
      }

      if (!snapshot.empty) {
        const docId = snapshot.docs[0].id
        await db.collection('entries').doc(docId).update(dataToSave)
        const updatedDoc = await db.collection('entries').doc(docId).get()
        entryResult = toObj(updatedDoc)
      } else {
        const docRef = await db.collection('entries').add({
          ...dataToSave,
          createdAt: new Date()
        })
        const newDoc = await docRef.get()
        entryResult = toObj(newDoc)
      }

      await dbService.updateStreak(userId)
      return entryResult
    } catch (err) {
      console.warn('[Firestore] Error saving entry, falling back to JSON:', err.message)
      const entries = readJson(ENTRIES_FILE)
      let entryIdx = entries.findIndex(e => {
        const matchUser = e.userId === userId.toString()
        const d = new Date(e.date)
        const matchDate = d >= start && d <= end
        return matchUser && matchDate
      })

      let entryResult
      if (entryIdx > -1) {
        const current = entries[entryIdx]
        entryResult = {
          ...current,
          ...entryData,
          antiWasteMetrics,
          date: entryData.date ? new Date(entryData.date).toISOString() : current.date,
          updatedAt: new Date().toISOString()
        }
        entries[entryIdx] = entryResult
      } else {
        entryResult = {
          id: Math.random().toString(36).substr(2, 9),
          _id: Math.random().toString(36).substr(2, 9),
          userId: userId.toString(),
          date: entryData.date ? new Date(entryData.date).toISOString() : new Date().toISOString(),
          antiWasteMetrics,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          ...entryData
        }
        entries.push(entryResult)
      }
      writeJson(ENTRIES_FILE, entries)
      await dbService.updateStreak(userId)
      return entryResult
    }
  },

  findEntriesInDateRange: async (userId, start, end, limit = 7) => {
    try {
      const snapshot = await db.collection('entries')
        .where('userId', '==', userId)
        .where('date', '>=', new Date(start))
        .where('date', '<=', new Date(end))
        .orderBy('date', 'desc')
        .limit(limit)
        .get()
      
      return snapshot.docs.map(doc => toObj(doc))
    } catch (err) {
      console.warn('[Firestore] Error finding entries in range, falling back to JSON:', err.message)
      const entries = readJson(ENTRIES_FILE)
      const startDate = new Date(start)
      const endDate = new Date(end)

      return entries
        .filter(e => {
          const matchUser = e.userId === userId.toString()
          const d = new Date(e.date)
          return matchUser && d >= startDate && d <= endDate
        })
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, limit)
    }
  },

  // REFLECTION METHODS
  saveReflection: async (userId, entryId, reflectionData) => {
    try {
      const snapshot = await db.collection('reflections')
        .where('userId', '==', userId)
        .where('entryId', '==', entryId)
        .limit(1)
        .get()
      
      const data = { ...reflectionData, userId, entryId, updatedAt: new Date() }

      if (!snapshot.empty) {
        const docId = snapshot.docs[0].id
        await db.collection('reflections').doc(docId).update(data)
        const updated = await db.collection('reflections').doc(docId).get()
        return toObj(updated)
      } else {
        const docRef = await db.collection('reflections').add({ ...data, createdAt: new Date() })
        const created = await docRef.get()
        return toObj(created)
      }
    } catch (err) {
      console.warn('[Firestore] Error saving reflection, falling back to JSON:', err.message)
      const reflections = readJson(REFLECTIONS_FILE)
      const idx = reflections.findIndex(r => r.userId === userId.toString() && r.entryId === entryId.toString())
      const reflectionItem = {
        id: idx > -1 ? reflections[idx].id : Math.random().toString(36).substr(2, 9),
        _id: idx > -1 ? reflections[idx]._id : Math.random().toString(36).substr(2, 9),
        userId: userId.toString(),
        entryId: entryId.toString(),
        ...reflectionData,
        updatedAt: new Date().toISOString()
      }
      if (idx > -1) reflections[idx] = reflectionItem
      else reflections.push(reflectionItem)
      writeJson(REFLECTIONS_FILE, reflections)
      return reflectionItem
    }
  },

  findReflectionByEntry: async (entryId) => {
    try {
      const snapshot = await db.collection('reflections').where('entryId', '==', entryId).limit(1).get()
      if (snapshot.empty) return null
      return toObj(snapshot.docs[0])
    } catch (err) {
      console.warn('[Firestore] Error finding reflection, falling back to JSON:', err.message)
      const reflections = readJson(REFLECTIONS_FILE)
      return reflections.find(r => r.entryId === entryId.toString()) || null
    }
  },

  // WEEKLY REPORT METHODS
  saveWeeklyReport: async (userId, start, end, reportData) => {
    const weekStart = new Date(start)
    const weekEnd = new Date(end)
    try {
      const snapshot = await db.collection('weekly_reports')
        .where('userId', '==', userId)
        .where('weekStart', '==', weekStart)
        .where('weekEnd', '==', weekEnd)
        .limit(1)
        .get()

      const data = { ...reportData, userId, weekStart, weekEnd, updatedAt: new Date() }

      if (!snapshot.empty) {
        const docId = snapshot.docs[0].id
        await db.collection('weekly_reports').doc(docId).update(data)
        const updated = await db.collection('weekly_reports').doc(docId).get()
        return toObj(updated)
      } else {
        const docRef = await db.collection('weekly_reports').add({ ...data, createdAt: new Date() })
        const created = await docRef.get()
        return toObj(created)
      }
    } catch (err) {
      console.warn('[Firestore] Error saving weekly report, falling back to JSON:', err.message)
      const reports = readJson(REPORTS_FILE)
      const idx = reports.findIndex(r => r.userId === userId.toString() && r.weekStart === weekStart.toISOString() && r.weekEnd === weekEnd.toISOString())
      const reportItem = {
        id: idx > -1 ? reports[idx].id : Math.random().toString(36).substr(2, 9),
        _id: idx > -1 ? reports[idx]._id : Math.random().toString(36).substr(2, 9),
        userId: userId.toString(),
        weekStart: weekStart.toISOString(),
        weekEnd: weekEnd.toISOString(),
        ...reportData,
        updatedAt: new Date().toISOString()
      }
      if (idx > -1) reports[idx] = reportItem
      else reports.push(reportItem)
      writeJson(REPORTS_FILE, reports)
      return reportItem
    }
  },

  findLatestWeeklyReport: async (userId) => {
    try {
      const snapshot = await db.collection('weekly_reports')
        .where('userId', '==', userId)
        .orderBy('updatedAt', 'desc')
        .limit(1)
        .get()
      if (snapshot.empty) return null
      return toObj(snapshot.docs[0])
    } catch (err) {
      console.warn('[Firestore] Error finding latest report, falling back to JSON:', err.message)
      const reports = readJson(REPORTS_FILE)
      return reports
        .filter(r => r.userId === userId.toString())
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))[0] || null
    }
  },

  // IDENTITY PROOF METHODS
  createIdentityProof: async (userId, proofText, category = 'discipline', entryDate = new Date()) => {
    const newProof = {
      userId,
      proofText,
      category,
      entryDate: new Date(entryDate),
      createdAt: new Date()
    }
    try {
      const docRef = await db.collection('identity_proofs').add(newProof)
      const created = await docRef.get()
      return toObj(created)
    } catch (err) {
      console.warn('[Firestore] Error creating identity proof, falling back to JSON:', err.message)
      const proofs = readJson(PROOFS_FILE)
      const jsonProof = {
        id: Math.random().toString(36).substr(2, 9),
        _id: Math.random().toString(36).substr(2, 9),
        ...newProof,
        entryDate: newProof.entryDate.toISOString(),
        createdAt: newProof.createdAt.toISOString()
      }
      proofs.push(jsonProof)
      writeJson(PROOFS_FILE, proofs)
      return jsonProof
    }
  },

  findIdentityProofs: async (userId) => {
    try {
      const snapshot = await db.collection('identity_proofs')
        .where('userId', '==', userId)
        .orderBy('createdAt', 'desc')
        .get()
      return snapshot.docs.map(doc => toObj(doc))
    } catch (err) {
      console.warn('[Firestore] Error finding identity proofs, falling back to JSON:', err.message)
      const proofs = readJson(PROOFS_FILE)
      return proofs
        .filter(p => p.userId === userId.toString())
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    }
  },

  getIdentityProofsCount: async (userId) => {
    try {
      const snapshot = await db.collection('identity_proofs').where('userId', '==', userId).get()
      return snapshot.size
    } catch (err) {
      console.warn('[Firestore] Error counting identity proofs, falling back to JSON:', err.message)
      const proofs = readJson(PROOFS_FILE)
      return proofs.filter(p => p.userId === userId.toString()).length
    }
  },

  // STREAK METHODS
  getStreak: async (userId) => {
    try {
      const doc = await db.collection('streaks').doc(userId).get()
      if (doc.exists) return toObj(doc)
      return await dbService.updateStreak(userId)
    } catch (err) {
      console.warn('[Firestore] Error getting streak, falling back to JSON:', err.message)
      const streaks = readJson(STREAKS_FILE)
      let streak = streaks.find(s => s.userId === userId.toString())
      if (!streak) {
        const entries = readJson(ENTRIES_FILE).filter(e => e.userId === userId.toString())
        streak = {
          id: userId.toString(),
          _id: userId.toString(),
          userId: userId.toString(),
          currentStreak: entries.length > 0 ? Math.min(entries.length, 7) : 0,
          longestStreak: entries.length > 0 ? Math.min(entries.length, 7) : 0,
          lastEntryDate: entries.length > 0 ? entries[0].date : null,
          totalEntries: entries.length
        }
        streaks.push(streak)
        writeJson(STREAKS_FILE, streaks)
      }
      return streak
    }
  },

  updateStreak: async (userId) => {
    try {
      const snapshot = await db.collection('entries')
        .where('userId', '==', userId)
        .orderBy('date', 'desc')
        .get()
      
      const entries = snapshot.docs.map(doc => toObj(doc))

      if (entries.length === 0) {
        const emptyStreak = {
          userId,
          currentStreak: 0,
          longestStreak: 0,
          lastEntryDate: null,
          totalEntries: 0,
          updatedAt: new Date()
        }
        await db.collection('streaks').doc(userId).set(emptyStreak)
        return { id: userId, _id: userId, ...emptyStreak }
      }

      const streakDoc = await db.collection('streaks').doc(userId).get()
      const currentStreakDoc = streakDoc.exists ? streakDoc.data() : { longestStreak: 0 }

      const uniqueDates = []
      const seen = new Set()
      entries.forEach(e => {
        const dStr = new Date(e.date).toDateString()
        if (!seen.has(dStr)) {
          seen.add(dStr)
          uniqueDates.push(new Date(e.date))
        }
      })

      const yesterday = new Date()
      yesterday.setDate(yesterday.getDate() - 1)
      yesterday.setHours(0, 0, 0, 0)

      const lastEntryDateClean = new Date(uniqueDates[0])
      lastEntryDateClean.setHours(0, 0, 0, 0)

      let currentStreak = 0
      if (lastEntryDateClean >= yesterday) {
        currentStreak = 1
        for (let i = 0; i < uniqueDates.length - 1; i++) {
          const currentDay = new Date(uniqueDates[i])
          currentDay.setHours(0, 0, 0, 0)
          const prevDayExpected = new Date(currentDay)
          prevDayExpected.setDate(prevDayExpected.getDate() - 1)
          prevDayExpected.setHours(0, 0, 0, 0)
          const nextDayInList = new Date(uniqueDates[i + 1])
          nextDayInList.setHours(0, 0, 0, 0)

          if (nextDayInList.getTime() === prevDayExpected.getTime()) currentStreak++
          else break
        }
      }

      const newStreak = {
        userId,
        currentStreak,
        longestStreak: Math.max(currentStreak, currentStreakDoc.longestStreak || 0),
        lastEntryDate: entries[0].date,
        totalEntries: entries.length,
        updatedAt: new Date()
      }

      await db.collection('streaks').doc(userId).set(newStreak)
      return { id: userId, _id: userId, ...newStreak }
    } catch (err) {
      console.warn('[Firestore] Error updating streak, falling back to JSON:', err.message)
      const streaks = readJson(STREAKS_FILE)
      const entries = readJson(ENTRIES_FILE).filter(e => e.userId === userId.toString())
      const idx = streaks.findIndex(s => s.userId === userId.toString())
      const streakItem = {
        id: userId.toString(),
        _id: userId.toString(),
        userId: userId.toString(),
        currentStreak: entries.length > 0 ? Math.min(entries.length, 7) : 0,
        longestStreak: entries.length > 0 ? Math.min(entries.length, 7) : 0,
        lastEntryDate: entries.length > 0 ? entries[0].date : null,
        totalEntries: entries.length,
        updatedAt: new Date().toISOString()
      }
      if (idx > -1) streaks[idx] = streakItem
      else streaks.push(streakItem)
      writeJson(STREAKS_FILE, streaks)
      return streakItem
    }
  },

  // CLEAR DATA
  clearSeedData: async (userId) => {
    try {
      const collections = ['entries', 'reflections', 'weekly_reports', 'identity_proofs']
      for (const coll of collections) {
        const snapshot = await db.collection(coll).where('userId', '==', userId).get()
        const batch = db.batch()
        snapshot.docs.forEach(doc => batch.delete(doc.ref))
        await batch.commit()
      }
      await db.collection('streaks').doc(userId).delete()
    } catch (err) {
      console.warn('[Firestore] Error clearing data, falling back to JSON:', err.message)
      const entries = readJson(ENTRIES_FILE).filter(e => e.userId !== userId.toString())
      writeJson(ENTRIES_FILE, entries)
      const reflections = readJson(REFLECTIONS_FILE).filter(r => r.userId !== userId.toString())
      writeJson(REFLECTIONS_FILE, reflections)
      const reports = readJson(REPORTS_FILE).filter(r => r.userId !== userId.toString())
      writeJson(REPORTS_FILE, reports)
      const proofs = readJson(PROOFS_FILE).filter(p => p.userId !== userId.toString())
      writeJson(PROOFS_FILE, proofs)
      const streaks = readJson(STREAKS_FILE).filter(s => s.userId !== userId.toString())
      writeJson(STREAKS_FILE, streaks)
    }
  }
}
