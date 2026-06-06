import { GoogleGenerativeAI } from '@google/generative-ai'
import dotenv from 'dotenv'

dotenv.config()

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)

// Helper to safely parse JSON from Gemini's response
const parseJsonFromResponse = (text) => {
  try {
    const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/)
    if (jsonMatch) return JSON.parse(jsonMatch[1])
    return JSON.parse(text)
  } catch (err) {
    console.error('Failed to parse Gemini JSON output:', err)
    return null
  }
}

export const reflectEntryWithGemini = async ({ gratitude, mainEntry, learned, affirmations, previousEntries, date }) => {
  if (!process.env.GEMINI_API_KEY) {
    console.warn('GEMINI_API_KEY is not defined. Skipping AI reflect.')
    return null
  }

  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash', generationConfig: { responseMimeType: "application/json" } })

  const prompt = `You are a compassionate, perceptive AI journaling companion. Read the following daily entry components and reflect deeply on them.
  
Date: ${date}
Main Entry: ${mainEntry}
Gratitude: ${gratitude}
Learned: ${learned}
Affirmations: ${affirmations.join(', ')}

Please return a JSON object with EXACTLY these keys:
- "theme": A brief 2-4 word theme for the day.
- "guidance": A 1-2 sentence compassionate observation.
- "growthPattern": A short note on growth observed.
- "tomorrowsInvitation": A gentle question for tomorrow.
- "gentleAffirmation": A powerful, validating affirmation.
- "futureSelfLetter": A short encouraging message from their future self.
- "shadowPrompt": A prompt asking about an emotion they might be avoiding.
- "patternTags": An array of 3-5 string tags reflecting the emotional patterns.
- "identityNote": A short sentence about the identity they are building.
`

  try {
    const result = await model.generateContent(prompt)
    const text = result.response.text()
    return JSON.parse(text)
  } catch (err) {
    console.error('Gemini Reflection Error:', err)
    return null
  }
}

export const transformEntryWithGemini = async ({ rawLog, chaosVenting, identityProofVault, date }) => {
  if (!process.env.GEMINI_API_KEY) {
    console.warn('GEMINI_API_KEY is not defined. Skipping AI transformation.')
    return null
  }

  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash', generationConfig: { responseMimeType: "application/json" } })

  const prompt = `You are an elegant, insightful editor and observer. Read the raw journaling input and transform it.

Date: ${date}
Raw Log: ${rawLog}
Chaos/Venting: ${chaosVenting}
Identity Proof: ${identityProofVault}

Return a JSON object with EXACTLY these keys:
- "elegantRewrite": A beautifully written, empathetic summary of what they expressed (1 paragraph).
- "patternIntelligence": An array of objects, each with "category" (string) and "insight" (string).
- "shadowPrompt": A provocative question about what's underneath their venting.
- "weeklyTheme": A 2-4 word theme.
`

  try {
    const result = await model.generateContent(prompt)
    const text = result.response.text()
    return JSON.parse(text)
  } catch (err) {
    console.error('Gemini Transformation Error:', err)
    return null
  }
}

export const generateWeeklyReportWithGemini = async (entries) => {
  if (!process.env.GEMINI_API_KEY) {
    console.warn('GEMINI_API_KEY is not defined. Skipping AI weekly report.')
    return null
  }

  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash', generationConfig: { responseMimeType: "application/json" } })

  const entriesText = entries.map(e => `Date: ${e.date}\nMood: ${e.moodToken}\nEntry: ${e.rawLog}`).join('\n\n')

  const prompt = `You are an analytical and compassionate life coach. Review the following journal entries from the past week and synthesize a report.

Entries:
${entriesText}

Return a JSON object with EXACTLY these keys:
- "patternDetected": A paragraph describing the emotional/behavioral patterns this week.
- "shadowInsight": An observation about something they might be ignoring or avoiding.
- "manifestationAudit": A note on how their actions align with their goals.
- "identityShift": A sentence about who they are becoming based on their actions.
- "nextWeekPrompts": An array of 3 thought-provoking journaling prompts for next week.
- "weeklyAffirmation": A powerful, overarching affirmation for the week.
`

  try {
    const result = await model.generateContent(prompt)
    const text = result.response.text()
    return JSON.parse(text)
  } catch (err) {
    console.error('Gemini Weekly Report Error:', err)
    return null
  }
}
