import mongoose from 'mongoose'
import SovereignEntry from './SovereignEntry.js'

const StreakSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    currentStreak: { type: Number, default: 0 },
    longestStreak: { type: Number, default: 0 },
    lastEntryDate: { type: Date },
    totalEntries: { type: Number, default: 0 }
  },
  { timestamps: true }
)

StreakSchema.statics.calculateStreak = async function (userId) {
  // Find all entries for this user sorted by date descending
  const entries = await SovereignEntry.find({ userId }).sort({ date: -1 })
  
  let streakDoc = await this.findOne({ userId })
  if (!streakDoc) {
    streakDoc = new this({ userId })
  }

  if (entries.length === 0) {
    streakDoc.currentStreak = 0
    streakDoc.lastEntryDate = null
    streakDoc.totalEntries = 0
    await streakDoc.save()
    return streakDoc
  }

  streakDoc.totalEntries = entries.length
  streakDoc.lastEntryDate = entries[0].date

  // Extract unique dates formatted as strings to avoid duplicate logs in a single day
  const uniqueDates = []
  const seen = new Set()

  entries.forEach(e => {
    const dStr = new Date(e.date).toDateString()
    if (!seen.has(dStr)) {
      seen.add(dStr)
      uniqueDates.push(new Date(e.date))
    }
  })

  // Check if streak is broken (i.e. last entry is older than yesterday)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  yesterday.setHours(0, 0, 0, 0)

  const lastEntryDateClean = new Date(uniqueDates[0])
  lastEntryDateClean.setHours(0, 0, 0, 0)

  if (lastEntryDateClean < yesterday) {
    // Streak is broken
    streakDoc.currentStreak = 0
  } else {
    // Calculate current streak
    let current = 1
    for (let i = 0; i < uniqueDates.length - 1; i++) {
      const currentDay = new Date(uniqueDates[i])
      currentDay.setHours(0, 0, 0, 0)

      const prevDayExpected = new Date(currentDay)
      prevDayExpected.setDate(prevDayExpected.getDate() - 1)
      prevDayExpected.setHours(0, 0, 0, 0)

      const nextDayInList = new Date(uniqueDates[i + 1])
      nextDayInList.setHours(0, 0, 0, 0)

      if (nextDayInList.getTime() === prevDayExpected.getTime()) {
        current++
      } else {
        break
      }
    }
    streakDoc.currentStreak = current
  }

  // Update longest streak
  if (streakDoc.currentStreak > streakDoc.longestStreak) {
    streakDoc.longestStreak = streakDoc.currentStreak
  }

  await streakDoc.save()
  return streakDoc
}

export default mongoose.model('Streak', StreakSchema)
