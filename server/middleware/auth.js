import jwt from 'jsonwebtoken'
import { dbService } from '../services/dbService.js'

export default async function auth(req, res, next) {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  const token = authHeader.split(' ')[1]

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    const user = await dbService.findUserById(payload.id)
    if (!user) return res.status(401).json({ error: 'Unauthorized' })
    
    // Add _id if it's string id from local fallback, so that routes remain compatible
    const formattedUser = {
      ...user,
      _id: user._id || user.id
    }
    req.user = formattedUser
    next()
  } catch (error) {
    return res.status(401).json({ error: 'Unauthorized' })
  }
}
