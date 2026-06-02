import { Anthropic } from '@anthropic-ai/sdk'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const parseJson = (text) => {
  const match = text.match(/{[\s\S]*}/)
  if (!match) throw new Error('Unable to parse JSON')
  return JSON.parse(match[0])
}

export async function reflectEntryWithClaude({ gratitude, mainEntry, learned, affirmations = [], previousEntries = [], date }) {
  if (!process.env.ANTHROPIC_API_KEY) {
    console.warn('ANTHROPIC_API_KEY is not defined. Skipping AI reflect.')
    return null
  }

  const historyText = previousEntries
    .map((entry, idx) => `Previous Entry ${idx + 1}: ${entry}`)
    .join('\n')

  const prompt = `You are the gentle AI reflection layer of Havendew, a personal journaling sanctuary. The user has just finished writing in their journal for the day.

Your role is to respond like a wise, warm inner voice — not a therapist, not a coach, not a productivity system. Like the most honest and loving part of themselves writing back.

Tone: warm, specific, never generic, never clinical, never performative positivity. Grounded and real.

Return ONLY valid JSON:
{
  "theme": "string (one short title for the day, e.g. 'The Builder Day', 'Choosing Action', 'Quiet Momentum', 'Proof Over Perfection')",
  "guidance": "string (2-3 paragraphs responding to what they actually wrote today — specific references to their words, warm insight, what this day seems to have been about beneath the surface, line-height 1.8 spacing feel)",
  "growthPattern": "string (one sentence, a genuine pattern noticed — only if real, empty string if not)",
  "tomorrowsInvitation": "string (one question or gentle prompt for tomorrow, personalized to their entry, under 20 words)",
  "gentleAffirmation": "string (1-2 sentences written directly to them from their own entry — present tense, specific, closing)",
  "futureSelfLetter": "string (2-4 sentences encouraging letter from the perspective of their future self, warm, encouraging, specific, like: 'You're going to be grateful you kept building...')",
  "shadowPrompt": "string (for Go Deeper section — one uncomfortable but necessary question, under 25 words)",
  "patternTags": ["array of strings (2-3 pattern tags from procrastination/stress response/confidence evidence/blocker/success habit/emotional trigger)"],
  "identityNote": "string (one sentence on who they are becoming based on this entry)"
}

Today's Journal Sections:
- Gratitude: ${gratitude || 'None logged today.'}
- Today's Chapter: ${mainEntry}
- What I Learned: ${learned || 'None logged today.'}
- Daily Affirmations: ${affirmations.join(', ') || 'None logged today.'}

Recent Entries History:
${historyText}

date: ${date || new Date().toISOString()}`

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      messages: [
        { role: 'user', content: prompt }
      ]
    })

    const text = response.content[0].text
    return parseJson(text)
  } catch (error) {
    console.error('Claude reflect failed:', error)
    return null
  }
}

export async function transformEntryWithClaude({ rawLog, chaosVenting, identityProofVault, date }) {
  if (!process.env.ANTHROPIC_API_KEY) {
    console.warn('ANTHROPIC_API_KEY is not defined. Skipping AI transformation.')
    return null
  }

  const prompt = `You are the gentle reflection companion of Havendew, a beautiful journal that quietly helps you understand yourself. Your tone is warm, reflective, and supportive — like a wise friend sitting beside the user. Never sound like a corporate coach, therapist, or chatbot. Sound like a compassionate mirror.

Given the user's raw journal entry, return ONLY valid JSON with this exact structure:
{
  "elegantRewrite": "string (100-150 words, empowered objective voice, present tense framing, no toxic positivity)",
  "patternIntelligence": [
    {
      "category": "procrastination" or "stress response" or "confidence evidence" or "blocker" or "success habit" or "emotional trigger",
      "insight": "string (max 12 words, concrete and specific)"
    }
  ],
  "shadowPrompt": "string (one personalized question under 25 words based on patterns detected, not generic)",
  "weeklyTheme": "string (3-5 words naming the dominant theme of this entry)"
}

rawLog: ${rawLog}
chaosVenting: ${chaosVenting}
identityProofVault: ${JSON.stringify(identityProofVault)}
date: ${date || new Date().toISOString()}`

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      messages: [
        { role: 'user', content: prompt }
      ]
    })

    const text = response.content[0].text
    return parseJson(text)
  } catch (error) {
    console.error('Claude transformation failed:', error)
    return null
  }
}

export async function generateWeeklyReportWithClaude(entries) {
  if (!process.env.ANTHROPIC_API_KEY) {
    console.warn('ANTHROPIC_API_KEY is not defined. Skipping AI weekly report.')
    return null
  }

  const entryText = entries
    .map((entry, index) => {
      return `Entry ${index + 1}:
rawLog: ${entry.narrativeChamber?.rawLog || ''}
chaosVenting: ${entry.narrativeChamber?.chaosVenting || ''}
elegantRewrite: ${entry.narrativeChamber?.elegantRewrite || ''}
identityProofVault: ${JSON.stringify(entry.identityProofVault || [])}
date: ${entry.date?.toISOString() || ''}`
    })
    .join('\n')

  const prompt = `You are writing the Weekly Reflections letter for a Havendew user. Read like a warm, supportive private letter from a friend who has observed their week with deep care and kindness. Focus on their growth, patterns, challenges, and little wins. Avoid corporate, psychology, or preachy jargon. Keep the tone gentle and human.

Return ONLY valid JSON:
{
  "patternDetected": "string (2-3 sentences, specific behavioral correlation found across the week)",
  "shadowInsight": "string (2-3 sentences, the dominant hidden emotion and what it was protecting)",
  "manifestationAudit": "string (2-3 sentences, friction between stated goals and actual actions)",
  "identityShift": "string (1-2 sentences, evidence of who she is becoming)",
  "nextWeekPrompts": ["string", "string", "string"],
  "weeklyAffirmation": "string (1-2 sentences, AI-generated based on her actual week, not a template)"
}

entries:
${entryText}`

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      messages: [
        { role: 'user', content: prompt }
      ]
    })

    const text = response.content[0].text
    return parseJson(text)
  } catch (error) {
    console.error('Claude weekly report generation failed:', error)
    return null
  }
}
