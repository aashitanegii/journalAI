import mongoose from 'mongoose'

const WeeklyReportSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    weekStart: { type: Date, required: true },
    weekEnd: { type: Date, required: true },
    patternDetected: { type: String, default: '' },
    shadowInsight: { type: String, default: '' },
    reflectionAudit: { type: String, default: '' },
    identityShift: { type: String, default: '' },
    nextWeekPrompts: [{ type: String }], // Array of 3 strings
    weeklyAffirmation: { type: String, default: '' }
  },
  { timestamps: true }
)

export default mongoose.model('WeeklyReport', WeeklyReportSchema)
