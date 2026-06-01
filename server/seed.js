import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'
import { dbService } from './services/dbService.js'

dotenv.config()

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/sovereign'

async function runSeed() {
  console.log('Connecting to database (checking MongoDB availability)...')
  
  try {
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 2000 // Fast fail
    })
    console.log('Successfully connected to MongoDB. Seeding in Mongoose mode.')
  } catch (err) {
    console.warn('\n[Database] MongoDB is offline. Seeding in Local JSON File mode.')
  }

  // 1. Create or Find seed user
  const email = 'sovereign@example.com'
  let user = await dbService.findUserByEmail(email)
  
  if (user) {
    console.log('Seed user already exists. Cleaning all collections for this user...')
    const userId = user._id || user.id
    await dbService.clearSeedData(userId)
  } else {
    console.log('Creating new seed user...')
    const hashedPassword = await bcrypt.hash('sovereign123', 10)
    user = await dbService.createUser({
      name: 'Sovereign User',
      email,
      password: hashedPassword
    })
    
    // Set some onboarding values
    const userId = user._id || user.id
    await dbService.updateUserProfile(userId, {
      displayName: 'Sovereign',
      goals: ['Build premium code architecture', 'Maintain consistent recovery cycles', 'dissolve imposter comparisons'],
      currentFocus: 'Sovereign Launch Launchpad',
      biggestChallenge: 'Overthinking client UI feedback and delaying refactoring',
      desiredIdentity: 'Systematic Structural Architect'
    })
  }

  const userId = user._id || user.id

  // 2. Generate 7 days of entries
  const sampleEntries = [
    {
      offsetDays: 6,
      moodToken: 'Focused',
      entrySeal: '⚡',
      abundanceReset: ['coffee', 'rest'],
      rawLog: 'Felt highly driven today. Built the core database architecture for the new project. Kept focus sharp but skipped my evening wind-down because of structural excitement.',
      chaosVenting: 'Felt anxious about the deadline, but channeled it into rapid prototyping.',
      elegantRewrite: 'Channeled emotional pressure into tangible system architecture, building the foundation.',
      proofs: ['Coded 6 hours straight without screen distractions', 'Completed schema review on schedule'],
      meaningfulActions: ['Coded schema', 'Completed documentation review', 'Drank 3L water'],
      avoidanceBehaviors: ['Checked notifications 2 times'],
      dominantEmotion: 'excitement',
      reflection: 'Operating from intense excitement can trigger slight structural neglect in sleep patterns.',
      sleepRefinement: 'Set strict bedtime alarms.',
      focusRefinement: 'Deactivate chat notifications.',
      reflectionData: {
        shadowPrompt: 'What makes you associate extreme excitement with ignoring biological limits?',
        patternNote: 'High drive leads to evening wind-down neglect.',
        morningGap: 'Your intention was focus. Here\'s what showed up instead: High structural output combined with recovery omission.',
        weeklyTheme: 'Algorithmic Foundation',
        affirmation: 'I build clean structures while honoring my body\'s baseline.'
      }
    },
    {
      offsetDays: 5,
      moodToken: 'Calm',
      entrySeal: '🌙',
      abundanceReset: ['rest', 'movement'],
      rawLog: 'A quiet, deep integration day. Walked in nature, reviewed goals. Did not force coding output, which felt uncomfortable but necessary to avoid systemic fatigue.',
      chaosVenting: 'Felt lazy when not outputting. Need to remember rest is a strategic mechanic, not avoidance.',
      elegantRewrite: 'Protected energy reservoirs through deliberate restoration.',
      proofs: ['Took a full 3-hour disconnected rest block', 'Completed emotional self-audit'],
      meaningfulActions: ['Nature walk integration', 'Reviewed strategic roadmap'],
      avoidanceBehaviors: [],
      dominantEmotion: 'pressure',
      reflection: 'Felt guilty for resting, recognizing my core trigger that associates value purely with output.',
      sleepRefinement: '8 hours completed.',
      focusRefinement: 'Keep workspace clean.',
      reflectionData: {
        shadowPrompt: 'What would happen if your worth was decoupled from daily lines of code?',
        patternNote: 'Rest triggers productivity imposter guilt.',
        morningGap: 'Your intention was recovery. Here\'s what showed up instead: Quiet natural integration alongside moderate guilt.',
        weeklyTheme: 'Energy Conservation',
        affirmation: 'Rest is a high-leverage mechanical priority.'
      }
    },
    {
      offsetDays: 4,
      moodToken: 'Tired but disciplined',
      entrySeal: '⚡',
      abundanceReset: ['coffee'],
      rawLog: 'Fatigue was heavy in the morning. Pushed through the first 3 Pomodoros anyway. Cleaned up legacy CSS files and fixed authentication bugs. Slowly integrated momentum.',
      chaosVenting: 'Woke up completely exhausted. Wanted to cancel all standups, but didn\'t.',
      elegantRewrite: 'Maintained execution standards despite elevated biological fatigue.',
      proofs: ['Showed up to standup on time', 'Resolved 3 blocker issues while tired'],
      meaningfulActions: ['Resolved blockers', 'Cleaned up styling assets'],
      avoidanceBehaviors: ['Spent 20 minutes scrolling tech blogs'],
      dominantEmotion: 'pressure',
      reflection: 'Fatigue was triggering insecurity about output volume, which I countered with simple checklist completion.',
      sleepRefinement: 'Sleep was disrupted. Need warm bath.',
      focusRefinement: 'Set blocks on tech blogs.',
      reflectionData: {
        shadowPrompt: 'Why does physical fatigue trigger feelings of professional inadequacy?',
        patternNote: 'Tiredness drives checklist overcompensation.',
        morningGap: 'Your intention was persistence. Here\'s what showed up instead: Consistent tactical output despite sleep fatigue.',
        weeklyTheme: 'Mechanical Resilience',
        affirmation: 'I execute with precision even when my emotional reserves are low.'
      }
    },
    {
      offsetDays: 3,
      moodToken: 'Triumphant',
      entrySeal: '✨',
      abundanceReset: ['coffee', 'movement'],
      rawLog: 'Absolute breakthrough today. Fixed the websocket sync issue and successfully tested the AI compiler service. Energy was radiant and highly infectious during reviews.',
      chaosVenting: '',
      elegantRewrite: 'Celebrated a systemic breakthrough in core services.',
      proofs: ['Fixed the websocket blocker', 'Led the architecture meeting with absolute clarity'],
      meaningfulActions: ['Shipped WebSocket sync', 'AI route testing completed', 'Lead review panel'],
      avoidanceBehaviors: [],
      dominantEmotion: 'hope',
      reflection: 'Hope was the primary emotional driver, reducing resistance to difficult refactorings.',
      sleepRefinement: 'Sleep was outstanding.',
      focusRefinement: 'Continue with high-vibration schedule.',
      reflectionData: {
        shadowPrompt: 'How can you capture this breakthrough mindset and anchor it for low-energy cycles?',
        patternNote: 'Success creates temporary emotional buoyancy.',
        morningGap: 'Your intention was breakthrough. Here\'s what showed up instead: High-vibe algorithmic delivery and breakthrough success.',
        weeklyTheme: 'System Integration',
        affirmation: 'I anchor my architectural victories into my permanent identity.'
      }
    },
    {
      offsetDays: 2,
      moodToken: 'Overwhelmed',
      entrySeal: '🌙',
      abundanceReset: ['coffee'],
      rawLog: 'Too many concurrent demands. Received negative feedback on the client UI. Felt defensive and immediately wanted to isolate. Spent 2 hours looking at competitor apps instead of refactoring.',
      chaosVenting: 'Felt like a complete imposter after the feedback. Wanted to throw the code away.',
      elegantRewrite: 'Navigated intense negative feedback and internal comparison.',
      proofs: ['Acknowledged defensive triggers without lash-out', 'Drafted a constructive response to client feedback'],
      meaningfulActions: ['Drafted feedback response'],
      avoidanceBehaviors: ['Looked at competitors for 2 hours', 'Avoided database testing tasks'],
      dominantEmotion: 'comparison',
      reflection: 'Comparison triggered fear of inadequacy, driving avoidance loops and competitor distractions.',
      sleepRefinement: 'Disrupted sleep due to overthinking.',
      focusRefinement: 'Block competitor links during core blocks.',
      reflectionData: {
        shadowPrompt: 'What makes you seek competitor distractions when your work faces external critique?',
        patternNote: 'Feedback friction triggers competitor comparison avoidance.',
        morningGap: 'Your intention was composure. Here\'s what showed up instead: Internal defense mechanisms triggered by client feedback.',
        weeklyTheme: 'Critique Calibration',
        affirmation: 'Friction is simply raw data to refine my code.'
      }
    },
    {
      offsetDays: 1,
      moodToken: 'Disconnected',
      entrySeal: '🌸',
      abundanceReset: ['rest'],
      rawLog: 'Felt numb and detached from the vision today. Worked mechanically but lacked the intuitive drive. Completed routine admin tasks but delayed the core algorithm refactoring.',
      chaosVenting: 'Just felt totally empty and uninspired. Questioned why I\'m even building this.',
      elegantRewrite: 'Maintained systemic baseline operations during a low-motivation cycle.',
      proofs: ['Completed 4 administrative compliance tasks', 'Maintained professional boundaries during reviews'],
      meaningfulActions: ['Routine admin compliance', 'Answered all backlogged emails'],
      avoidanceBehaviors: ['Delayed core algorithm refactoring', 'Extended lunch by 45 minutes'],
      dominantEmotion: 'loneliness',
      reflection: 'Loneliness was quietly operating beneath, masquerading as simple boredom and technical fatigue.',
      sleepRefinement: 'Need earlier wind-down.',
      focusRefinement: 'Schedule check-in with support.',
      reflectionData: {
        shadowPrompt: 'Why does empty isolation trigger avoidance of high-leverage refactorings?',
        patternNote: 'Isolation drains the vision drive.',
        morningGap: 'Your intention was presence. Here\'s what showed up instead: Disconnected compliance logging and task avoidance.',
        weeklyTheme: 'Vision Calibration',
        affirmation: 'I execute baseline functions even when uninspired.'
      }
    },
    {
      offsetDays: 0,
      moodToken: 'Calm',
      entrySeal: '☀️',
      abundanceReset: ['movement'],
      rawLog: 'Returned to center. Refactored the core algorithm using a highly elegant modular structure. Accepted the previous client feedback constructively and updated the layouts to match. Feeling integrated.',
      chaosVenting: 'A bit nervous about tomorrow\'s launch, but keeping my breathing steady.',
      elegantRewrite: 'Returned to systemic focus and structured execution.',
      proofs: ['Successfully refactored the algorithm', 'Finished UI adjustments based on feedback'],
      meaningfulActions: ['Refactored algorithm', 'UI layout adjustments', 'Drank 3.5L water'],
      avoidanceBehaviors: [],
      dominantEmotion: 'hope',
      reflection: 'Hope and structured breathing successfully dissolved the residue of comparison and launch anxiety.',
      sleepRefinement: 'Set relaxing music before sleep.',
      focusRefinement: 'Maintain clean, focused workspaces.',
      reflectionData: {
        shadowPrompt: 'What makes you associate algorithmic refactoring with a return to emotional composure?',
        patternNote: 'Restructured code structures your mind.',
        morningGap: 'Your intention was integration. Here\'s what showed up instead: Composed algorithmic refactoring and launch readiness.',
        weeklyTheme: 'System Synthesis',
        affirmation: 'I am the architect of my code and my inner state.'
      }
    }
  ]

  // Seed Entries, Proofs, and Reflections
  for (const sample of sampleEntries) {
    const entryDate = new Date()
    entryDate.setDate(entryDate.getDate() - sample.offsetDays)

    const payload = {
      date: entryDate.toISOString(),
      operatingMode: 'Builder Mode',
      moodToken: sample.moodToken,
      entrySeal: sample.entrySeal,
      abundanceReset: sample.abundanceReset,
      narrativeChamber: {
        rawLog: sample.rawLog,
        chaosVenting: sample.chaosVenting,
        elegantRewrite: sample.elegantRewrite
      },
      patternIntelligence: [
        {
          category: sample.offsetDays % 2 === 0 ? 'emotional trigger' : 'success habit',
          insight: sample.offsetDays % 2 === 0 ? 'Negative feedback triggers competitor comparison' : 'Pomodoro sequence breaks fatigue resistance'
        }
      ],
      identityProofVault: sample.proofs,
      strategicReset: {
        sleepRefinement: sample.sleepRefinement,
        focusRefinement: sample.focusRefinement,
        studyStrategy: 'Focus on high-leverage refactorings first.',
        emotionalRegulation: 'Grounding breath sequence.'
      },
      antiWasteMetrics: {
        meaningfulActions: sample.meaningfulActions,
        avoidanceBehaviors: sample.avoidanceBehaviors
      },
      shadowScan: {
        dominantEmotion: sample.dominantEmotion,
        reflection: sample.reflection
      },
      innerCompass: {
        intuitiveReflection: 'Maintained structural integrity this week.',
        symbolicMeaning: sample.reflectionData.affirmation,
        seasonAnalysis: 'High efficiency with slight recovery neglect.'
      }
    }

    const savedEntry = await dbService.saveEntry(userId, payload)
    const entryId = savedEntry._id || savedEntry.id
    
    // Save daily Reflection document
    await dbService.saveReflection(userId, entryId, {
      shadowPrompt: sample.reflectionData.shadowPrompt,
      patternNote: sample.reflectionData.patternNote,
      morningGap: sample.reflectionData.morningGap,
      weeklyTheme: sample.reflectionData.weeklyTheme,
      affirmation: sample.reflectionData.affirmation
    })

    // Seed individual IdentityProof documents
    for (const p of sample.proofs) {
      await dbService.createIdentityProof(userId, p, 'discipline', entryDate)
    }

    console.log(`Seeded fully compiled day: ${entryDate.toDateString()}`)
  }

  // Seed a single WeeklyReport document
  const reportStart = new Date()
  reportStart.setDate(reportStart.getDate() - 7)
  const reportEnd = new Date()

  await dbService.saveWeeklyReport(userId, reportStart, reportEnd, {
    patternDetected: 'You maintained a consistent cadence of logging strategic actions, showing strong execution patterns, but feedback critiques trigger brief comparison avoidance cycles.',
    shadowInsight: 'Defensive competitor reviews masquarade as simple administrative exhaustion to protect you from fears of inadequacy.',
    reflectionAudit: 'Stated intentions were aligned with recovery, but 2 out of 7 days omitted recovery wind-downs due to architectural excitement.',
    identityShift: 'You are actively shifting from a defensive task-completer to a systematic structural leader.',
    nextWeekPrompts: [
      'What makes you seek competitor distractions when your work faces external critique?',
      'How can you allocate 1 hour of disconnected structural work before standup?',
      'What would it look like to prioritize algorithm refactoring when feeling tired?'
    ],
    weeklyAffirmation: 'I am the deliberate architect of my code, my recovery, and my inner composure.'
  })

  // Trigger streak calculation
  await dbService.updateStreak(userId)

  console.log('\nSUCCESS: 7 days of Sovereign Entries, Reflections, Proofs, and Weekly Letter seeded successfully!')
  console.log(`Seed User: ${email}`)
  console.log(`Password: sovereign123`)

  if (mongoose.connection && mongoose.connection.readyState === 1) {
    await mongoose.connection.close()
    console.log('Database connection closed.')
  }
}

runSeed().catch(err => {
  console.error('Seeding failed:', err)
  process.exit(1)
})
