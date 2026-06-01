import mongoose from 'mongoose'

const SovereignEntrySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: Date, default: Date.now },
    operatingMode: {
      type: String,
      enum: ['Exam War Room', 'Glow Protocol', 'Builder Mode', 'Wealth Mode'],
      default: 'Builder Mode'
    },
    moodToken: {
      type: String,
      enum: ['Calm', 'Focused', 'Overwhelmed', 'Triumphant', 'Disconnected', 'Tired but disciplined']
    },
    abundanceReset: [{ type: String }],
    narrativeChamber: {
      rawLog: { type: String, required: true },
      chaosVenting: { type: String, default: '' },
      elegantRewrite: { type: String, default: '' }
    },
    innerCompass: {
      intuitiveReflection: String,
      symbolicMeaning: String,
      seasonAnalysis: String
    },
    patternIntelligence: [
      {
        category: {
          type: String,
          enum: ['procrastination', 'stress response', 'confidence evidence', 'blocker', 'success habit', 'emotional trigger']
        },
        insight: String
      }
    ],
    identityProofVault: [{ type: String }],
    strategicReset: {
      sleepRefinement: String,
      focusRefinement: String,
      studyStrategy: String,
      emotionalRegulation: String
    },
    antiWasteMetrics: {
      meaningfulActions: [String],
      avoidanceBehaviors: [String],
      efficiencyScore: { type: Number, min: 0, max: 100 }
    },
    shadowScan: {
      dominantEmotion: {
        type: String,
        enum: ['fear', 'loneliness', 'comparison', 'pressure', 'excitement', 'anger', 'hope', 'overwhelm']
      },
      reflection: String
    },
    entrySeal: { type: String, default: '' },
    keepsakePhoto: { type: String, default: '' },
    gratitudeText: { type: String, default: '' },
    whatILearned: { type: String, default: '' },
    affirmations: [{ type: String }],
    snapshots: [
      {
        snapshotType: { type: String, default: 'Win' },
        content: { type: String, default: '' }
      }
    ],
    aiReflection: {
      theme: { type: String, default: '' },
      guidance: { type: String, default: '' },
      growthPattern: { type: String, default: '' },
      tomorrowsInvitation: { type: String, default: '' },
      gentleAffirmation: { type: String, default: '' },
      futureSelfLetter: { type: String, default: '' },
      shadowPrompt: { type: String, default: '' },
      patternTags: [{ type: String }],
      identityNote: { type: String, default: '' }
    },
    weeklyReportGenerated: { type: Boolean, default: false }
  },
  { timestamps: true }
)

SovereignEntrySchema.pre('save', function (next) {
  const meaningful = this.antiWasteMetrics?.meaningfulActions?.length || 0
  const avoidance = this.antiWasteMetrics?.avoidanceBehaviors?.length || 0
  const total = meaningful + avoidance
  if (!this.antiWasteMetrics) {
    this.antiWasteMetrics = {}
  }
  this.antiWasteMetrics.efficiencyScore = total > 0 ? Math.round((meaningful / total) * 100) : 0
  next()
})

export default mongoose.model('SovereignEntry', SovereignEntrySchema)
