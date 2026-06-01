import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { dbService } from '../services/dbService.js'
import auth from '../middleware/auth.js'

const router = express.Router()

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' })
    }

    const existing = await dbService.findUserByEmail(email.toLowerCase())
    if (existing) {
      return res.status(400).json({ error: 'Email already in use' })
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const user = await dbService.createUser({
      name,
      email: email.toLowerCase(),
      password: hashedPassword
    })

    const userId = user._id || user.id
    const token = jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' })
    res.json({ user: { id: userId, name: user.name, email: user.email }, token })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Failed to register user' })
  }
})

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' })
    }

    const user = await dbService.findUserByEmail(email.toLowerCase())
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    const userId = user._id || user.id
    const token = jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' })
    res.json({ user: { id: userId, name: user.name, email: user.email }, token })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Failed to login' })
  }
})

router.get('/me', auth, (req, res) => {
  res.json({ user: req.user })
})

router.put('/profile', auth, async (req, res) => {
  try {
    const userId = req.user._id || req.user.id
    const { displayName, goals, currentFocus, biggestChallenge, desiredIdentity } = req.body

    const updated = await dbService.updateUserProfile(userId, {
      displayName,
      goals: Array.isArray(goals) ? goals : [],
      currentFocus,
      biggestChallenge,
      desiredIdentity
    })

    if (!updated) {
      return res.status(404).json({ error: 'User not found' })
    }

    res.json({ user: updated })
  } catch (error) {
    console.error('Profile update failed:', error)
    res.status(500).json({ error: 'Failed to update user profile' })
  }
})

export default router
