import fs from 'fs'
import path from 'path'
import User from '../models/User.js'
import SovereignEntry from '../models/SovereignEntry.js'
import Reflection from '../models/Reflection.js'
import WeeklyReport from '../models/WeeklyReport.js'
import IdentityProof from '../models/IdentityProof.js'
import Streak from '../models/Streak.js'
import mongoose from 'mongoose'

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

const isMongoConnected = () => {
  return mongoose.connection && mongoose.connection.readyState === 1
}

export const dbService = {
  // USER METHODS
  findUserByEmail: async (email) => {
    if (isMongoConnected()) {
      return User.findOne({ email })
    }
    const users = readJson(USERS_FILE)
    return users.find(u => u.email === email) || null
  },

  createUser: async ({ name, email, password }) => {
    if (isMongoConnected()) {
      return User.create({ name, email, password })
    }
    const users = readJson(USERS_FILE)
    const newUser = {
      _id: new mongoose.Types.ObjectId().toString(),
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
    users.push(newUser)
    writeJson(USERS_FILE, users)
    return newUser
  },

  findUserById: async (id) => {
    if (isMongoConnected()) {
      return User.findById(id).select('-password')
    }
    const users = readJson(USERS_FILE)
    const user = users.find(u => u._id === id || u.id === id)
    if (!user) return null
    const { password, ...rest } = user
    return rest
  },

  updateUserProfile: async (id, profileData) => {
    if (isMongoConnected()) {
      return User.findByIdAndUpdate(id, profileData, { new: true }).select('-password')
    }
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
  },

  // ENTRY METHODS
  findTodayEntry: async (userId) => {
    const start = new Date()
    start.setHours(0, 0, 0, 0)
    const end = new Date()
    end.setHours(23, 59, 59, 999)

    if (isMongoConnected()) {
      return SovereignEntry.findOne({
        userId,
        date: { $gte: start, $lte: end }
      })
    }

    const entries = readJson(ENTRIES_FILE)
    return entries.find(e => {
      const matchUser = e.userId === userId.toString()
      const d = new Date(e.date)
      const matchDate = d >= start && d <= end
      return matchUser && matchDate
    }) || null
  },

  findRecentEntries: async (userId, limit = 30) => {
    if (isMongoConnected()) {
      return SovereignEntry.find({ userId })
        .sort({ date: -1 })
        .limit(limit)
    }

    const entries = readJson(ENTRIES_FILE)
    return entries
      .filter(e => e.userId === userId.toString())
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, limit)
  },

  saveEntry: async (userId, entryData) => {
    const start = new Date()
    start.setHours(0, 0, 0, 0)
    const end = new Date()
    end.setHours(23, 59, 59, 999)

    let entryResult

    if (isMongoConnected()) {
      let entry = await SovereignEntry.findOne({
        userId,
        date: { $gte: start, $lte: end }
      })

      if (entry) {
        Object.assign(entry, entryData)
        entry.date = entryData.date ? new Date(entryData.date) : entry.date
        await entry.save()
      } else {
        entry = await SovereignEntry.create({
          ...entryData,
          userId,
          date: entryData.date ? new Date(entryData.date) : new Date()
        })
      }
      entryResult = entry
    } else {
      // JSON file based save
      const entries = readJson(ENTRIES_FILE)
      let entryIdx = entries.findIndex(e => {
        const matchUser = e.userId === userId.toString()
        const d = new Date(e.date)
        const matchDate = d >= start && d <= end
        return matchUser && matchDate
      })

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

      if (entryIdx > -1) {
        const current = entries[entryIdx]
        const updated = {
          ...current,
          ...entryData,
          antiWasteMetrics,
          gratitudeText: entryData.gratitudeText || current.gratitudeText || '',
          whatILearned: entryData.whatILearned || current.whatILearned || '',
          affirmations: entryData.affirmations || current.affirmations || [],
          snapshots: entryData.snapshots || current.snapshots || [],
          aiReflection: entryData.aiReflection || current.aiReflection || {
            theme: '', guidance: '', growthPattern: '', tomorrowsInvitation: '', gentleAffirmation: '', futureSelfLetter: '', shadowPrompt: '', patternTags: [], identityNote: ''
          },
          date: entryData.date ? new Date(entryData.date).toISOString() : current.date,
          updatedAt: new Date().toISOString()
        }
        entries[entryIdx] = updated
        writeJson(ENTRIES_FILE, entries)
        entryResult = updated
      } else {
        const newEntry = {
          _id: new mongoose.Types.ObjectId().toString(),
          userId: userId.toString(),
          date: entryData.date ? new Date(entryData.date).toISOString() : new Date().toISOString(),
          operatingMode: entryData.operatingMode || 'Builder Mode',
          moodToken: entryData.moodToken,
          abundanceReset: entryData.abundanceReset || [],
          narrativeChamber: entryData.narrativeChamber || { rawLog: '', chaosVenting: '', elegantRewrite: '' },
          innerCompass: entryData.innerCompass || { intuitiveReflection: '', symbolicMeaning: '', seasonAnalysis: '' },
          patternIntelligence: entryData.patternIntelligence || [],
          identityProofVault: entryData.identityProofVault || [],
          strategicReset: entryData.strategicReset || { sleepRefinement: '', focusRefinement: '', studyStrategy: '', emotionalRegulation: '' },
          antiWasteMetrics,
          shadowScan: entryData.shadowScan || { dominantEmotion: 'fear', reflection: '' },
          entrySeal: entryData.entrySeal || '',
          keepsakePhoto: entryData.keepsakePhoto || '',
          gratitudeText: entryData.gratitudeText || '',
          whatILearned: entryData.whatILearned || '',
          affirmations: entryData.affirmations || [],
          snapshots: entryData.snapshots || [],
          aiReflection: entryData.aiReflection || {
            theme: '', guidance: '', growthPattern: '', tomorrowsInvitation: '', gentleAffirmation: '', futureSelfLetter: '', shadowPrompt: '', patternTags: [], identityNote: ''
          },
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
        entries.push(newEntry)
        writeJson(ENTRIES_FILE, entries)
        entryResult = newEntry
      }
    }

    // Trigger streak calculation
    await dbService.updateStreak(userId)
    return entryResult
  },

  findEntriesInDateRange: async (userId, start, end, limit = 7) => {
    if (isMongoConnected()) {
      return SovereignEntry.find({
        userId,
        date: { $gte: start, $lte: end }
      })
        .sort({ date: -1 })
        .limit(limit)
    }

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
  },

  // REFLECTION METHODS
  saveReflection: async (userId, entryId, reflectionData) => {
    if (isMongoConnected()) {
      return Reflection.findOneAndUpdate(
        { userId, entryId },
        { ...reflectionData, userId, entryId },
        { upsert: true, new: true }
      )
    }
    const reflections = readJson(REFLECTIONS_FILE)
    const idx = reflections.findIndex(r => r.userId === userId.toString() && r.entryId === entryId.toString())
    const reflectionItem = {
      _id: idx > -1 ? reflections[idx]._id : new mongoose.Types.ObjectId().toString(),
      userId: userId.toString(),
      entryId: entryId.toString(),
      ...reflectionData,
      updatedAt: new Date().toISOString()
    }
    if (idx > -1) {
      reflections[idx] = reflectionItem
    } else {
      reflections.push(reflectionItem)
    }
    writeJson(REFLECTIONS_FILE, reflections)
    return reflectionItem
  },

  findReflectionByEntry: async (entryId) => {
    if (isMongoConnected()) {
      return Reflection.findOne({ entryId })
    }
    const reflections = readJson(REFLECTIONS_FILE)
    return reflections.find(r => r.entryId === entryId.toString()) || null
  },

  // WEEKLY REPORT METHODS
  saveWeeklyReport: async (userId, start, end, reportData) => {
    const weekStart = new Date(start).toISOString()
    const weekEnd = new Date(end).toISOString()
    if (isMongoConnected()) {
      return WeeklyReport.findOneAndUpdate(
        { userId, weekStart, weekEnd },
        { ...reportData, userId, weekStart, weekEnd },
        { upsert: true, new: true }
      )
    }
    const reports = readJson(REPORTS_FILE)
    const idx = reports.findIndex(r => r.userId === userId.toString() && r.weekStart === weekStart && r.weekEnd === weekEnd)
    const reportItem = {
      _id: idx > -1 ? reports[idx]._id : new mongoose.Types.ObjectId().toString(),
      userId: userId.toString(),
      weekStart,
      weekEnd,
      ...reportData,
      updatedAt: new Date().toISOString()
    }
    if (idx > -1) {
      reports[idx] = reportItem
    } else {
      reports.push(reportItem)
    }
    writeJson(REPORTS_FILE, reports)
    return reportItem
  },

  findLatestWeeklyReport: async (userId) => {
    if (isMongoConnected()) {
      return WeeklyReport.findOne({ userId }).sort({ createdAt: -1 })
    }
    const reports = readJson(REPORTS_FILE)
    return reports
      .filter(r => r.userId === userId.toString())
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))[0] || null
  },

  // IDENTITY PROOF METHODS
  createIdentityProof: async (userId, proofText, category = 'discipline', entryDate = new Date()) => {
    if (isMongoConnected()) {
      return IdentityProof.create({
        userId,
        proofText,
        category,
        entryDate
      })
    }
    const proofs = readJson(PROOFS_FILE)
    const newProof = {
      _id: new mongoose.Types.ObjectId().toString(),
      userId: userId.toString(),
      proofText,
      category,
      entryDate: new Date(entryDate).toISOString(),
      createdAt: new Date().toISOString()
    }
    proofs.push(newProof)
    writeJson(PROOFS_FILE, proofs)
    return newProof
  },

  findIdentityProofs: async (userId) => {
    if (isMongoConnected()) {
      return IdentityProof.find({ userId }).sort({ createdAt: -1 })
    }
    const proofs = readJson(PROOFS_FILE)
    return proofs
      .filter(p => p.userId === userId.toString())
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  },

  getIdentityProofsCount: async (userId) => {
    if (isMongoConnected()) {
      return IdentityProof.countDocuments({ userId })
    }
    const proofs = readJson(PROOFS_FILE)
    return proofs.filter(p => p.userId === userId.toString()).length
  },

  // STREAK METHODS
  getStreak: async (userId) => {
    if (isMongoConnected()) {
      let streak = await Streak.findOne({ userId })
      if (!streak) {
        streak = await Streak.calculateStreak(userId)
      }
      return streak
    }
    const streaks = readJson(STREAKS_FILE)
    let streak = streaks.find(s => s.userId === userId.toString())
    if (!streak) {
      // Calculate inline fallback
      const entries = readJson(ENTRIES_FILE).filter(e => e.userId === userId.toString())
      streak = {
        _id: new mongoose.Types.ObjectId().toString(),
        userId: userId.toString(),
        currentStreak: entries.length > 0 ? Math.min(entries.length, 7) : 0, // simple seed mock
        longestStreak: entries.length > 0 ? Math.min(entries.length, 7) : 0,
        lastEntryDate: entries.length > 0 ? entries[0].date : null,
        totalEntries: entries.length
      }
      streaks.push(streak)
      writeJson(STREAKS_FILE, streaks)
    }
    return streak
  },

  updateStreak: async (userId) => {
    if (isMongoConnected()) {
      return Streak.calculateStreak(userId)
    }
    const streaks = readJson(STREAKS_FILE)
    const entries = readJson(ENTRIES_FILE).filter(e => e.userId === userId.toString())
    const idx = streaks.findIndex(s => s.userId === userId.toString())
    const streakItem = {
      _id: idx > -1 ? streaks[idx]._id : new mongoose.Types.ObjectId().toString(),
      userId: userId.toString(),
      currentStreak: entries.length > 0 ? Math.min(entries.length, 7) : 0,
      longestStreak: entries.length > 0 ? Math.min(entries.length, 7) : 0,
      lastEntryDate: entries.length > 0 ? entries[0].date : null,
      totalEntries: entries.length,
      updatedAt: new Date().toISOString()
    }
    if (idx > -1) {
      streaks[idx] = streakItem
    } else {
      streaks.push(streakItem)
    }
    writeJson(STREAKS_FILE, streaks)
    return streakItem
  },

  // CLEAR DATA
  clearSeedData: async (userId) => {
    if (isMongoConnected()) {
      await SovereignEntry.deleteMany({ userId })
      await Reflection.deleteMany({ userId })
      await WeeklyReport.deleteMany({ userId })
      await IdentityProof.deleteMany({ userId })
      await Streak.deleteMany({ userId })
      return
    }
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
