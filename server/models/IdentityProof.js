import mongoose from 'mongoose'

const IdentityProofSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    proofText: { type: String, required: true },
    category: { type: String, default: 'discipline' }, // e.g. discipline, focus, resilience
    entryDate: { type: Date, default: Date.now }
  },
  { timestamps: true }
)

export default mongoose.model('IdentityProof', IdentityProofSchema)
