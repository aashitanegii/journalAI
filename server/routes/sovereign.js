import express from 'express'
import auth from '../middleware/auth.js'
import { dbService } from '../services/dbService.js'
import {
  transformEntryWithClaude,
  reflectEntryWithClaude,
  generateWeeklyReportWithClaude
} from '../services/claudeService.js'

const router = express.Router()

router.post('/entry', auth, async (req, res) => {
  try {
    const entryBody = req.body
    const userId = req.user._id || req.user.id
    const entry = await dbService.saveEntry(userId, entryBody)
    res.json(entry)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Unable to save entry' })
  }
})

router.get('/entry/today', auth, async (req, res) => {
  try {
    const userId = req.user._id || req.user.id
    const entry = await dbService.findTodayEntry(userId)
    res.json(entry || null)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Unable to fetch today entry' })
  }
})

router.get('/entries', auth, async (req, res) => {
  try {
    const userId = req.user._id || req.user.id
    const entries = await dbService.findRecentEntries(userId, 30)
    res.json(entries)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Unable to fetch entries' })
  }
})

router.get('/identity-score', auth, async (req, res) => {
  try {
    const userId = req.user._id || req.user.id
    
    // 1. Get identity proofs count
    const proofCount = await dbService.getIdentityProofsCount(userId)

    // 2. Get last 30 entries for efficiency score average
    const recent = await dbService.findRecentEntries(userId, 30)
    let avgEfficiency = 0
    if (recent.length > 0) {
      const sum = recent.reduce((acc, entry) => {
        const score = entry.antiWasteMetrics?.efficiencyScore || 0
        return acc + score
      }, 0)
      avgEfficiency = Math.round(sum / recent.length)
    }

    // 3. Get current streak
    const streak = await dbService.getStreak(userId)
    const currentStreak = streak ? streak.currentStreak : 0

    // 4. Calculate compound identity score index
    const compound = Math.round((proofCount * 2) + (avgEfficiency * 0.6) + (currentStreak * 3))
    const identityScore = Math.min(compound, 100)

    res.json({
      identityScore,
      proofCount,
      avgEfficiency,
      currentStreak
    })
  } catch (error) {
    console.error('Identity score calculation failed:', error)
    res.status(500).json({ error: 'Failed to calculate identity score' })
  }
})

// Single AI reflect endpoint
router.post('/reflect', auth, async (req, res) => {
  try {
    const { gratitude, mainEntry, learned, affirmations = [], previousEntries = [], date } = req.body
    const result = await reflectEntryWithClaude({
      gratitude,
      mainEntry,
      learned,
      affirmations,
      previousEntries,
      date
    })

    if (!result) {
      return res.json({
        theme: "A Awaiting Day",
        guidance: "Today held something worth writing down. That alone is evidence of someone paying attention to their own life.",
        growthPattern: "",
        tomorrowsInvitation: "What part of today do you want to carry forward?",
        gentleAffirmation: "You showed up today. That always counts.",
        futureSelfLetter: "You're going to be grateful you kept building even when the vision felt larger than your skills. The version of you reading this months from now won't remember every obstacle. She'll remember that you stayed.",
        shadowPrompt: "What emotion did you not write about?",
        patternTags: [],
        identityNote: "Someone who keeps returning to themselves."
      })
    }

    res.json(result)
  } catch (error) {
    console.error(error)
    res.json({
      theme: "A Awaiting Day",
      guidance: "Today held something worth writing down. That alone is evidence of someone paying attention to their own life.",
      growthPattern: "",
      tomorrowsInvitation: "What part of today do you want to carry forward?",
      gentleAffirmation: "You showed up today. That always counts.",
      futureSelfLetter: "You're going to be grateful you kept building even when the vision felt larger than your skills. The version of you reading this months from now won't remember every obstacle. She'll remember that you stayed.",
      shadowPrompt: "What emotion did you not write about?",
      patternTags: [],
      identityNote: "Someone who keeps returning to themselves."
    })
  }
})

router.post('/transform', auth, async (req, res) => {
  try {
    const { rawLog, chaosVenting, identityProofVault, date } = req.body
    const result = await transformEntryWithClaude({
      rawLog,
      chaosVenting,
      identityProofVault,
      date
    })

    if (!result) {
      return res.json({
        elegantRewrite: `[Objective Alignment Log] ${rawLog.slice(0, 100)}...`,
        patternIntelligence: [
          { category: 'success habit', insight: 'Logged baseline narrative in the citadel.' }
        ],
        shadowPrompt: 'What emotional operations are secretly guiding your behaviors today?',
        weeklyTheme: 'Algorithmic Integration Baseline'
      })
    }

    res.json(result)
  } catch (error) {
    console.error(error)
    res.json({
      elegantRewrite: `[Objective Alignment Log] ${rawLog.slice(0, 100)}...`,
      patternIntelligence: [
        { category: 'success habit', insight: 'Logged baseline narrative in the citadel.' }
      ],
      shadowPrompt: 'What emotional operations are secretly guiding your behaviors today?',
      weeklyTheme: 'Algorithmic Integration Baseline'
    })
  }
})

router.post('/weekly-report', auth, async (req, res) => {
  try {
    const { weekStartDate } = req.body
    const start = weekStartDate ? new Date(weekStartDate) : new Date()
    start.setHours(0, 0, 0, 0)
    const end = new Date(start)
    end.setDate(end.getDate() + 7)
    end.setHours(23, 59, 59, 999)

    const userId = req.user._id || req.user.id
    const entries = await dbService.findEntriesInDateRange(userId, start, end, 7)

    const report = await generateWeeklyReportWithClaude(entries)
    if (!report) {
      return res.json({
        patternDetected: "You are building something real. The entries this week show someone showing up even when it was hard.",
        shadowInsight: "There is something beneath the productivity that wants to be acknowledged. Rest is not the enemy.",
        manifestationAudit: "The intention was clear. The execution was human. Both count.",
        identityShift: "You are becoming someone who keeps going.",
        nextWeekPrompts: [
          "What would you do this week if you weren't afraid of being slow?",
          "Which version of yourself showed up most this week?",
          "What truth are you avoiding writing down?"
        ],
        weeklyAffirmation: "Discipline compounds even on imperfect days. You are proof of that."
      })
    }
    res.json(report)
  } catch (error) {
    console.error(error)
    res.json({
      patternDetected: "You are building something real. The entries this week show someone showing up even when it was hard.",
      shadowInsight: "There is something beneath the productivity that wants to be acknowledged. Rest is not the enemy.",
      manifestationAudit: "The intention was clear. The execution was human. Both count.",
      identityShift: "You are becoming someone who keeps going.",
      nextWeekPrompts: [
        "What would you do this week if you weren't afraid of being slow?",
        "Which version of yourself showed up most this week?",
        "What truth are you avoiding writing down?"
      ],
      weeklyAffirmation: "Discipline compounds even on imperfect days. You are proof of that."
    })
  }
})

router.get('/weekly-report/latest', auth, async (req, res) => {
  try {
    const userId = req.user._id || req.user.id
    const report = await dbService.findLatestWeeklyReport(userId)
    res.json(report || null)
  } catch (error) {
    console.error('Failed to get latest weekly report:', error)
    res.status(500).json({ error: 'Failed to fetch weekly report' })
  }
})

router.post('/era-name', auth, async (req, res) => {
  try {
    const { entries = [] } = req.body
    if (entries.length === 0) {
      return res.json({ eraName: 'Era of New Beginnings' })
    }

    const moods = entries.map(e => e.moodToken).filter(Boolean)

    let eraName = 'Era of Sovereign Building'
    if (moods.includes('Triumphant')) {
      eraName = 'Era of System Synthesis'
    } else if (moods.includes('Overwhelmed')) {
      eraName = 'Era of Resilience Under Stress'
    } else if (moods.includes('Focused')) {
      eraName = 'Era of Extreme Focus'
    } else if (moods.includes('Calm')) {
      eraName = 'Era of Intentional Composure'
    } else if (moods.includes('Tired but disciplined')) {
      eraName = 'Era of Mechanical Persistence'
    }

    res.json({ eraName })
  } catch (err) {
    console.error(err)
    res.json({ eraName: 'Era of Sovereign Building' })
  }
})

router.patch('/user/profile', auth, async (req, res) => {
  try {
    const userId = req.user._id || req.user.id
    const { displayName, goals, currentFocus, biggestChallenge, desiredIdentity, operatingMode } = req.body

    const updated = await dbService.updateUserProfile(userId, {
      displayName,
      goals: Array.isArray(goals) ? goals : undefined,
      currentFocus,
      biggestChallenge,
      desiredIdentity,
      operatingMode
    })

    if (!updated) {
      return res.status(404).json({ error: 'User not found' })
    }

    res.json({ user: updated })
  } catch (error) {
    console.error('PATCH profile update failed:', error)
    res.status(500).json({ error: 'Failed to update user profile' })
  }
})

export default router

