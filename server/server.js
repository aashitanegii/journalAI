import express from 'express'
import path from 'path'
import { fileURLToPath } from 'url'
import cors from 'cors'
import dotenv from 'dotenv'
import connectDB from './config/db.js'
import authRoutes from './routes/auth.js'
import sovereignRoutes from './routes/sovereign.js'

dotenv.config()

const app = express()
app.use(cors())
app.use(express.json())

try {
  await connectDB()
} catch (err) {
  console.warn('[Database] Initial MongoDB connection refused. Server starting with local JSON database fallback enabled.')
}

app.use('/api/auth', authRoutes)
app.use('/api/sovereign', sovereignRoutes)
app.use('/api/havendew', sovereignRoutes)
app.use('/api/reflect', sovereignRoutes)

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Serve frontend static files
app.use(express.static(path.join(__dirname, 'dist')))

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'))
})

app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ error: 'Server error' })
})

const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
