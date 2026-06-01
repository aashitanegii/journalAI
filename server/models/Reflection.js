import mongoose from 'mongoose'

const ReflectionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    entryId: { type: mongoose.Schema.Types.ObjectId, ref: 'SovereignEntry', required: true },
    shadowPrompt: { type: String, default: '' },
    patternNote: { type: String, default: '' },
    morningGap: { type: String, default: '' }, // Morning intention vs evening log connection Text
    weeklyTheme: { type: String, default: '' },
    affirmation: { type: String, default: '' }
  },
  { timestamps: true }
)

export default mongoose.model('Reflection', ReflectionSchema)
