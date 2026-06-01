import mongoose from 'mongoose'

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    // Onboarding fields
    displayName: { type: String, default: '' },
    goals: [{ type: String }],
    currentFocus: { type: String, default: '' },
    biggestChallenge: { type: String, default: '' },
    desiredIdentity: { type: String, default: '' }
  },
  { timestamps: true }
)

export default mongoose.model('User', UserSchema)
