import React, { useState, useEffect, useRef } from 'react'
import useEntry from '../hooks/useEntry'
import MoodRail from '../components/MoodRail'
import BentoCard from '../components/BentoCard'

const GRATITUDE_PRESETS = [
  { text: '☕ Coffee', value: 'coffee' },
  { text: '🌙 Rest', value: 'rest' },
  { text: '💛 Support', value: 'support' },
  { text: '🌿 Movement', value: 'movement' },
  { text: '⚡ Progress', value: 'progress' }
]

const SNAPSHOT_TYPES = [
  { emoji: '🏆', label: 'Win' },
  { emoji: '💡', label: 'Realization' },
  { emoji: '📸', label: 'Memory' },
  { emoji: '❤️', label: 'Connection' },
  { emoji: '🌱', label: 'Growth' },
  { emoji: '🎉', label: 'Celebration' }
]

export default function EntryWorkspace({ onBack }) {
  const { todayEntry, previousEntry, saveEntry, entries } = useEntry()

  // Base state
  const [mood, setMood] = useState('Calm')
  const [entrySeal, setEntrySeal] = useState('') // emoji seal overlay

  // 1. Gratitude
  const [gratitudeText, setGratitudeText] = useState('')
  const [gratitudeChips, setGratitudeChips] = useState([])
  const [customChip, setCustomChip] = useState('')

  // 2. Today's Chapter (Hero entry)
  const [rawLog, setRawLog] = useState('')
  const [showStickerPicker, setShowStickerPicker] = useState(false)

  // 3. Snapshots
  const [snapshots, setSnapshots] = useState([])
  const [activeSnapshotType, setActiveSnapshotType] = useState('Win')
  const [snapshotInput, setSnapshotInput] = useState('')

  // 4. What I Learned
  const [whatILearned, setWhatILearned] = useState('')

  // 5. Daily Affirmations
  const [affirmations, setAffirmations] = useState([])
  const [affirmationInput, setAffirmationInput] = useState('')

  // Keepsakes (Polaroids)
  const [keepsakes, setKeepsakes] = useState([])

  // 6. Collapsible Extra Prompts
  const [showExtraPrompts, setShowExtraPrompts] = useState(false)
  const [shadowEmotion, setShadowEmotion] = useState('fear')
  const [shadowReflection, setShadowReflection] = useState('')
  const [shadowPromptText, setShadowPromptText] = useState('What emotion secretly ran operations today?')
  const [patternReflection, setPatternReflection] = useState('')
  const [proofInput, setProofInput] = useState('')
  const [proofs, setProofs] = useState([])
  const [emotionalReflection, setEmotionalReflection] = useState('')

  // Save & AI States
  const [showReflection, setShowReflection] = useState(false)
  const [aiReflection, setAiReflection] = useState(null)
  const [loadingAI, setLoadingAI] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  // Autosave Draft states
  const [autosaveStatus, setAutosaveStatus] = useState('')
  const [draftRestored, setDraftRestored] = useState(false)
  const [loadingFromDraft, setLoadingFromDraft] = useState(true)

  // Collapsible: Go Deeper inside AI reflect
  const [showGoDeeper, setShowGoDeeper] = useState(false)

  // File Uploader Reference
  const fileInputRef = useRef(null)

  // Calculate dynamic Chapter title header
  const getChapterHeader = () => {
    if (!entries) return 'Chapter 001'
    const sorted = [...entries].sort((a, b) => new Date(a.date) - new Date(b.date))
    let idx = -1
    if (todayEntry) {
      idx = sorted.findIndex(e => e._id === todayEntry._id)
    }
    if (idx === -1) {
      idx = entries.length
    }
    const num = idx + 1
    const dayStr = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })
    return `Chapter ${String(num).padStart(3, '0')} · ${dayStr}`
  }

  // Load shadow prompt from previous entry if available
  useEffect(() => {
    if (previousEntry && previousEntry.shadowScan?.reflection) {
      setShadowPromptText(
        `What makes you hold onto ${previousEntry.shadowScan.dominantEmotion || 'resistance'} when seeking alignment?`
      )
    } else {
      setShadowPromptText("What emotion secretly ran operations today?")
    }
  }, [previousEntry])

  // Load from todayEntry or localStorage Draft on mount
  useEffect(() => {
    const loadInitialData = async () => {
      const todayStr = new Date().toISOString().split('T')[0]
      const savedDraft = localStorage.getItem(`havendew-draft-${todayStr}`)

      if (savedDraft) {
        try {
          const draft = JSON.parse(savedDraft)
          setMood(draft.mood || 'Calm')
          setGratitudeText(draft.gratitudeText || '')
          setGratitudeChips(draft.gratitudeChips || [])
          setRawLog(draft.rawLog || '')
          setSnapshots(draft.snapshots || [])
          setWhatILearned(draft.whatILearned || '')
          setAffirmations(draft.affirmations || [])
          setKeepsakes(draft.keepsakes || [])
          setEntrySeal(draft.entrySeal || '')
          setShadowEmotion(draft.shadowEmotion || 'fear')
          setShadowReflection(draft.shadowReflection || '')
          setPatternReflection(draft.patternReflection || '')
          setProofs(draft.proofs || [])
          setEmotionalReflection(draft.emotionalReflection || '')
          setDraftRestored(true)
        } catch (e) {
          console.error('Failed to parse draft details:', e)
        }
      } else if (todayEntry) {
        setMood(todayEntry.moodToken || 'Calm')
        setGratitudeChips(todayEntry.abundanceReset || [])
        setGratitudeText(todayEntry.gratitudeText || '')
        setRawLog(todayEntry.narrativeChamber?.rawLog || '')
        setWhatILearned(todayEntry.whatILearned || '')
        setAffirmations(todayEntry.affirmations || [])
        setEntrySeal(todayEntry.entrySeal || '')
        setShadowEmotion(todayEntry.shadowScan?.dominantEmotion || 'fear')
        setShadowReflection(todayEntry.shadowScan?.reflection || '')

        try {
          if (todayEntry.keepsakePhoto) {
            const parsed = JSON.parse(todayEntry.keepsakePhoto)
            if (Array.isArray(parsed)) {
              setKeepsakes(parsed)
            } else {
              setKeepsakes([{ image: todayEntry.keepsakePhoto, caption: '', moodSticker: '🌸' }])
            }
          }
        } catch {
          if (todayEntry.keepsakePhoto) {
            setKeepsakes([{ image: todayEntry.keepsakePhoto, caption: '', moodSticker: '🌸' }])
          }
        }

        if (todayEntry.snapshots) {
          setSnapshots(todayEntry.snapshots.map(s => ({ type: s.snapshotType, content: s.content })))
        }

        if (todayEntry.aiReflection && todayEntry.aiReflection.theme) {
          setAiReflection(todayEntry.aiReflection)
          setShowReflection(true)
        }
      }
      setLoadingFromDraft(false)
    }

    loadInitialData()
  }, [todayEntry])

  // Debounced Autosave draft to localStorage (2000ms debounce)
  useEffect(() => {
    if (loadingFromDraft) return

    setAutosaveStatus('Saving...')
    const todayStr = new Date().toISOString().split('T')[0]

    const timer = setTimeout(() => {
      const draftData = {
        mood,
        gratitudeText,
        gratitudeChips,
        rawLog,
        snapshots,
        whatILearned,
        affirmations,
        keepsakes,
        entrySeal,
        shadowEmotion,
        shadowReflection,
        patternReflection,
        proofs,
        emotionalReflection
      }
      localStorage.setItem(`havendew-draft-${todayStr}`, JSON.stringify(draftData))
      setAutosaveStatus('Saved ✓')

      const clearTimer = setTimeout(() => setAutosaveStatus(''), 2000)
      return () => clearTimeout(clearTimer)
    }, 2000)

    return () => clearTimeout(timer)
  }, [
    mood,
    gratitudeText,
    gratitudeChips,
    rawLog,
    snapshots,
    whatILearned,
    affirmations,
    keepsakes,
    entrySeal,
    shadowEmotion,
    shadowReflection,
    patternReflection,
    proofs,
    emotionalReflection,
    loadingFromDraft
  ])

  // Gratitude preset toggle handler
  const handleTogglePresetChip = (val) => {
    if (gratitudeChips.includes(val)) {
      setGratitudeChips(gratitudeChips.filter(c => c !== val))
    } else {
      setGratitudeChips([...gratitudeChips, val])
    }
  }

  // Custom gratitude chip add
  const handleAddCustomChip = () => {
    if (customChip.trim() && !gratitudeChips.includes(customChip.trim())) {
      setGratitudeChips([...gratitudeChips, customChip.trim()])
      setCustomChip('')
    }
  }

  // Snapshot list add
  const handleAddSnapshot = () => {
    if (snapshotInput.trim()) {
      setSnapshots([
        ...snapshots,
        { type: activeSnapshotType, content: snapshotInput.trim().slice(0, 120) }
      ])
      setSnapshotInput('')
    }
  }

  // Polaroid base64 keepsake photo processor
  const handleKeepsakeUpload = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        const img = new Image()
        img.src = reader.result
        img.onload = () => {
          const canvas = document.createElement('canvas')
          const MAX_WIDTH = 400
          const MAX_HEIGHT = 400
          let width = img.width
          let height = img.height
          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width
              width = MAX_WIDTH
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height
              height = MAX_HEIGHT
            }
          }
          canvas.width = width
          canvas.height = height
          const ctx = canvas.getContext('2d')
          ctx.drawImage(img, 0, 0, width, height)
          const dataUrl = canvas.toDataURL('image/jpeg', 0.75)

          setKeepsakes([
            ...keepsakes,
            { image: dataUrl, caption: '', moodSticker: '' }
          ])
        }
      }
      reader.readAsDataURL(file)
    }
  }

  const handleUpdateKeepsakeCaption = (idx, value) => {
    const updated = [...keepsakes]
    updated[idx].caption = value
    setKeepsakes(updated)
  }

  const handleSelectKeepsakeSticker = (idx, sticker) => {
    const updated = [...keepsakes]
    updated[idx].moodSticker = updated[idx].moodSticker === sticker ? '' : sticker
    setKeepsakes(updated)
  }

  const handleRemoveKeepsake = (idx) => {
    setKeepsakes(keepsakes.filter((_, i) => i !== idx))
  }

  // Affirmations lists
  const handleAddAffirmation = () => {
    if (affirmationInput.trim() && !affirmations.includes(affirmationInput.trim())) {
      setAffirmations([...affirmations, affirmationInput.trim()])
      setAffirmationInput('')
    }
  }

  const handleRemoveAffirmation = (idx) => {
    setAffirmations(affirmations.filter((_, i) => i !== idx))
  }

  // Checklist proofs
  const handleAddProof = () => {
    if (proofInput.trim() && !proofs.includes(proofInput.trim())) {
      setProofs([...proofs, proofInput.trim()])
      setProofInput('')
    }
  }

  const handleRemoveProof = (idx) => {
    setProofs(proofs.filter((_, i) => i !== idx))
  }

  // Formatting log toolbar shortcuts
  const handleFormatText = (style) => {
    const textarea = document.getElementById('chapter-editor-box')
    if (!textarea) return
    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const text = textarea.value
    const selected = text.substring(start, end)
    
    let formatted = ''
    if (style === 'bold') formatted = `**${selected}**`
    else if (style === 'italic') formatted = `*${selected}*`
    else if (style === 'underline') formatted = `<u>${selected}</u>`

    setRawLog(text.substring(0, start) + formatted + text.substring(end))
    
    // Focus back and set selection
    setTimeout(() => {
      textarea.focus()
      textarea.setSelectionRange(start + 2, start + 2 + selected.length)
    }, 50)
  }

  // Complete Save Narrative and trigger smooth scroll to reflection
const REFLECTION_FALLBACK = {
  theme: "A Day of Quiet Sovereign Building",
  guidance: "Today held something worth writing down. That alone is evidence of someone paying attention to their own life. You are constructing a life of intent, brick by brick, even when the progress is quiet.",
  growthPattern: "Sovereign persistence through administrative and cognitive iterations.",
  tomorrowsInvitation: "What quiet victory from today will you carry into tomorrow?",
  gentleAffirmation: "You showed up for your vision today. That alone is enough.",
  futureSelfLetter: "You're going to be grateful you kept building even when the vision felt larger than your immediate skills. The version of you reading this months from now won't remember every small obstacle. She'll remember that you stayed.",
  shadowPrompt: "What truth did you leave unwritten today to protect your composure?",
  patternTags: ["persistence", "intentional-rest", "building"],
  identityNote: "Someone who consistently returns to their center."
}

  const handleCloseTodayChapter = async () => {
    if (!rawLog.trim()) {
      alert("Your chapter is waiting to be written 🌸")
      return
    }

    setIsSaving(true)
    setLoadingAI(true)

    // Save initial text entries to local Mongoose / fallback JSON database
    const payload = {
      moodToken: mood,
      abundanceReset: gratitudeChips,
      gratitudeText,
      whatILearned,
      affirmations,
      snapshots: snapshots.map(s => ({ snapshotType: s.type, content: s.content })),
      keepsakePhoto: JSON.stringify(keepsakes), // parsed as JSON array string
      entrySeal,
      narrativeChamber: {
        rawLog,
        chaosVenting: shadowReflection || '',
        elegantRewrite: aiReflection?.guidance || ''
      },
      shadowScan: {
        dominantEmotion: shadowEmotion,
        reflection: shadowReflection
      },
      patternIntelligence: patternReflection ? [{ category: 'stress loops', insight: patternReflection }] : [],
      identityProofVault: proofs,
      innerCompass: {
        intuitiveReflection: emotionalReflection || '',
        symbolicMeaning: entrySeal || '',
        seasonAnalysis: ''
      }
    }

    const saved = await saveEntry(payload)

    if (saved) {
      // Clear localStorage autosaved drafts
      const todayStr = new Date().toISOString().split('T')[0]
      localStorage.removeItem(`havendew-draft-${todayStr}`)

      // Retrieve previous entries context
      const last3Logs = entries
        .slice(0, 3)
        .map(e => e.narrativeChamber?.rawLog || '')

      const API_URL = import.meta.env.PROD ? '' : (import.meta.env.VITE_API_URL || 'http://localhost:5000')
      const storedToken = localStorage.getItem('sovereign_token')

      try {
        const res = await fetch(`${API_URL}/api/reflect`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${storedToken}`
          },
          body: JSON.stringify({
            gratitude: gratitudeText,
            mainEntry: rawLog,
            learned: whatILearned,
            affirmations,
            previousEntries: last3Logs,
            date: new Date().toISOString()
          })
        })

        let refData = REFLECTION_FALLBACK

        if (res.ok) {
          refData = await res.json()
        }

        setAiReflection(refData)

        // Persistent AI reflections inside entry document
        await saveEntry({
          ...payload,
          aiReflection: refData,
          narrativeChamber: {
            ...payload.narrativeChamber,
            elegantRewrite: refData.guidance || ''
          }
        })
      } catch (err) {
        console.error('API Reflection failed:', err)
        setAiReflection(REFLECTION_FALLBACK)
        await saveEntry({
          ...payload,
          aiReflection: REFLECTION_FALLBACK,
          narrativeChamber: {
            ...payload.narrativeChamber,
            elegantRewrite: REFLECTION_FALLBACK.guidance || ''
          }
        })
      }

      setShowReflection(true)
      setLoadingAI(false)
      setIsSaving(false)

      // Scroll smoothly to reflection layer
      setTimeout(() => {
        const refLayer = document.getElementById('reflection-layer')
        if (refLayer) {
          refLayer.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      }, 300)
    } else {
      setLoadingAI(false)
      setIsSaving(false)
      alert('Failed to save daily log. Checking local synchronizer...')
    }
  }

  return (
    <div className="min-h-screen bg-transparent text-charcoal pb-32 animate-fadeIn font-sans relative">
      
      {/* Draft Restored Banner */}
      {draftRestored && (
        <div className="bg-[#8AAB84]/15 border-b border-[#8AAB84]/20 px-6 py-2 flex items-center justify-between z-30 relative animate-fadeIn font-sans text-xs text-charcoal/80 font-medium">
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#8AAB84] animate-pulse"></span>
            Draft restored ✓
          </span>
          <button onClick={() => setDraftRestored(false)} className="text-[#8AAB84] hover:text-charcoal font-bold text-sm px-2 select-none">
            ×
          </button>
        </div>
      )}

      {/* Page Header */}
      <header className="sticky top-0 bg-white/45 border-b border-charcoal/5 px-6 py-4 flex items-center justify-between z-20 backdrop-blur-md">
        <button onClick={onBack} className="flex items-center gap-1.5 text-xs font-bold tracking-widest text-charcoal/60 hover:text-charcoal uppercase transition-colors select-none font-sans">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
          </svg>
          <span>Today</span>
        </button>

        <h2 className="text-base md:text-lg font-serif font-light text-charcoal tracking-wide">
          {getChapterHeader()}
        </h2>

        <div className="w-16 text-right select-none font-medium">
          {autosaveStatus === 'Saving...' && (
            <span className="text-[10px] text-charcoal/40 animate-pulse">Saving...</span>
          )}
          {autosaveStatus === 'Saved ✓' && (
            <span className="text-[10px] text-[#8AAB84]">Saved ✓</span>
          )}
        </div>
      </header>

      {/* Main Sanctuary Layout */}
      <main className="max-w-2xl mx-auto px-6 py-10 space-y-12">

        {/* Global Mood Anchor */}
        <div className="space-y-3 bg-white/40 border border-white/35 backdrop-blur-xl rounded-3xl p-5 shadow-[0_10px_30px_rgba(192,185,221,0.1)] text-left">
          <p className="text-[10px] font-bold tracking-[0.15em] text-charcoal/40 uppercase">CHOOSE YOUR CURRENT ENERGY</p>
          <MoodRail selectedMood={mood} onSelect={setMood} />
        </div>

        {/* 🌸 SECTION 1: DAILY GRATITUDE 🌸 */}
        <section className="space-y-4 text-left">
          <div className="space-y-1">
            <h3 className="text-xl font-serif text-charcoal font-semibold flex items-center gap-2">
              <span>🌸</span> Daily Gratitude
            </h3>
            <p className="text-xs text-charcoal/50 italic">What is already beautiful in your life today?</p>
          </div>
          
          <textarea
            value={gratitudeText}
            onChange={(e) => setGratitudeText(e.target.value)}
            rows={3}
            placeholder="Focus on the small details — a warm cup, a kind word, quiet space..."
            className="w-full bg-[#F7F4EA]/40 border-0 rounded-2xl p-4 text-sm text-charcoal placeholder-charcoal/30 outline-none focus:ring-1 focus:ring-amber/30 transition-all resize-none shadow-xs"
          />

          {/* Quick Preset Chips */}
          <div className="space-y-3 pt-1">
            <div className="flex flex-wrap gap-2 items-center">
              {GRATITUDE_PRESETS.map((preset) => {
                const active = gratitudeChips.includes(preset.value)
                return (
                  <button
                    key={preset.value}
                    onClick={() => handleTogglePresetChip(preset.value)}
                    className={`text-xs px-3.5 py-1.5 rounded-full border transition-all duration-300 ${
                      active
                        ? 'bg-amber text-[#FAF9F6] border-amber shadow-xs scale-102'
                        : 'bg-white/45 text-charcoal/60 border-charcoal/10 hover:bg-white hover:text-charcoal'
                    }`}
                  >
                    {preset.text}
                  </button>
                )
              })}
            </div>
            
            {/* Custom gratitude chip */}
            <div className="flex items-center gap-2 max-w-sm pt-1">
              <input
                type="text"
                value={customChip}
                onChange={(e) => setCustomChip(e.target.value)}
                placeholder="Log a custom chip..."
                className="w-full bg-white/40 border border-charcoal/10 rounded-lg px-3 py-1.5 text-xs outline-none text-charcoal placeholder-charcoal/30 focus:border-amber focus:bg-white transition-all"
              />
              <button
                onClick={handleAddCustomChip}
                className="bg-charcoal text-[#FAF9F6] text-xs px-3 py-1.5 rounded-lg hover:bg-charcoal/90 transition-colors uppercase font-bold tracking-wider shrink-0"
              >
                Add
              </button>
            </div>

            {/* Render gratitude chips list */}
            {gratitudeChips.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-2">
                {gratitudeChips.map((chip) => {
                  const preset = GRATITUDE_PRESETS.find(p => p.value === chip)
                  const label = preset ? preset.text : `🌿 ${chip}`
                  return (
                    <span
                      key={chip}
                      className="inline-flex items-center gap-1 bg-amber/10 border border-amber/20 text-amber text-xs px-2.5 py-1 rounded-full animate-fadeIn font-medium select-none"
                    >
                      <span>{label}</span>
                      <button
                        type="button"
                        onClick={() => setGratitudeChips(gratitudeChips.filter(c => c !== chip))}
                        className="hover:text-gold font-bold text-[10px] pl-1 cursor-pointer"
                      >
                        ×
                      </button>
                    </span>
                  )
                })}
              </div>
            )}
          </div>

          {/* Render Keepsake Photo Trigger inside Gratitude section */}
          <div className="pt-2">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 text-xs text-amber font-semibold hover:text-gold transition-colors select-none"
            >
              <span>📸</span> Add a keepsake memory photo
            </button>
            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              onChange={handleKeepsakeUpload}
              className="hidden"
            />
          </div>
        </section>

        {/* 📖 SECTION 2: TODAY'S CHAPTER 📖 (HERO SECTION) */}
        <section className="space-y-4 text-left">
          <div className="space-y-1">
            <h3 className="text-2xl font-serif text-charcoal font-semibold flex items-center gap-2">
              <span>📖</span> Today's Chapter
            </h3>
            <p className="text-xs text-charcoal/50 italic">Tell the story of your day.</p>
          </div>

          {/* Minimal Formatting Toolbar */}
          <div className="flex items-center gap-2 border-b border-charcoal/5 pb-2">
            <button onClick={() => handleFormatText('bold')} className="p-1 px-2 text-xs font-bold text-charcoal/60 hover:text-charcoal bg-white/30 rounded-xs select-none">B</button>
            <button onClick={() => handleFormatText('italic')} className="p-1 px-2 text-xs italic text-charcoal/60 hover:text-charcoal bg-white/30 rounded-xs select-none">I</button>
            <button onClick={() => handleFormatText('underline')} className="p-1 px-2 text-xs underline text-charcoal/60 hover:text-charcoal bg-white/30 rounded-xs select-none">U</button>
            <div className="w-px h-4 bg-charcoal/10" />
            <button onClick={() => setShowStickerPicker(!showStickerPicker)} className="text-xs flex items-center gap-1 text-charcoal/60 hover:text-charcoal bg-white/30 px-2 py-0.5 rounded-xs select-none">
              <span>🎭</span> {entrySeal || 'Add seal'}
            </button>
          </div>

          {/* Overlay emoji seal selector */}
          {showStickerPicker && (
            <div className="bg-white/70 border border-charcoal/5 rounded-2xl p-4 flex gap-3 flex-wrap animate-fadeIn">
              {['🌸', '✨', '🌿', '⚡', '💛', '🦋', '🌙'].map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    setEntrySeal(s)
                    setShowStickerPicker(false)
                  }}
                  className="text-xl h-9 w-9 bg-white/80 rounded-full flex items-center justify-center border border-charcoal/10 hover:scale-110 active:scale-95 transition-transform"
                >
                  {s}
                </button>
              ))}
              <button onClick={() => {
                setEntrySeal('')
                setShowStickerPicker(false)
              }} className="text-xs font-bold text-red-500 uppercase px-2">Clear</button>
            </div>
          )}

          <textarea
            id="chapter-editor-box"
            value={rawLog}
            onChange={(e) => setRawLog(e.target.value)}
            rows={10}
            placeholder="What's on your mind today? Let your thoughts flow freely..."
            className="w-full bg-[#F7F4EA]/40 border-0 rounded-2xl p-4 text-sm text-charcoal placeholder-charcoal/30 outline-none focus:ring-1 focus:ring-amber/30 transition-all resize-none shadow-xs min-h-[220px]"
          />

          {/* Chapter Seals Badges rendering */}
          {entrySeal && (
            <div className="flex items-center gap-2 text-xs text-charcoal/65 font-medium italic">
              <span>Sealed with keepsake:</span>
              <span className="h-7 w-7 rounded-full bg-white/75 flex items-center justify-center shadow-xs border border-charcoal/5 font-normal text-sm animate-fadeIn">
                {entrySeal}
              </span>
            </div>
          )}
        </section>

        {/* 📸 SECTION: MOMENTS WORTH KEEPING 📸 */}
        <section className="space-y-4 text-left">
          <div className="space-y-1">
            <h3 className="text-[18px] md:text-[22px] font-serif text-charcoal font-semibold flex items-center gap-2">
              <span>📸</span> Moments Worth Keeping
            </h3>
            <p className="text-[10px] md:text-[11px] text-charcoal/50 italic">Visual snapshots, memories, and sensory details of your day.</p>
          </div>
 
          <div className="flex gap-4 overflow-x-auto py-4 px-2 no-scrollbar select-none w-full">
            {keepsakes.length === 0 ? (
              // Warm scrapbook placeholder card when no photos are uploaded
              <div
                onClick={() => fileInputRef.current?.click()}
                className="bg-white/45 backdrop-blur-xl border border-dashed border-charcoal/20 hover:border-amber rounded-3xl p-6 flex flex-col justify-center items-center text-center cursor-pointer group transition-all duration-300 hover:scale-[1.01] w-full min-h-[140px] shadow-[0_10px_30px_rgba(192,185,221,0.06)]"
              >
                <span className="text-2xl text-charcoal/30 group-hover:text-amber transition-colors select-none mb-1">📸</span>
                <h4 className="text-[14px] md:text-[15px] font-serif text-charcoal/70 group-hover:text-amber transition-colors font-medium">"Every garden begins with a single seed."</h4>
                <p className="text-[10px] md:text-[11px] text-charcoal/40 font-light mt-1 max-w-xs">
                  Capture a visual reminder, Polaroid, or keepsake to anchor this day. Click here to add a keepsake memory photo.
                </p>
              </div>
            ) : (
              keepsakes.map((k, idx) => {
                const rotation = idx % 2 === 0 ? '-rotate-[2deg]' : 'rotate-[1.5deg]'
                return (
                  <div
                    key={idx}
                    className={`relative bg-white border border-charcoal/10 shadow-md p-3 pb-6 rounded-xs w-44 shrink-0 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg ${rotation}`}
                  >
                    {/* Polaroid photo block */}
                    <div className="bg-charcoal/5 w-full h-28 rounded-xs overflow-hidden flex items-center justify-center border border-charcoal/5 relative select-none">
                      <img src={k.image} alt="polaroid memory" className="w-full h-full object-cover" />
                      
                      {/* Overlay selected keepsake seal badge */}
                      {k.moodSticker && (
                        <span className="absolute top-1.5 right-1.5 text-xs h-5 w-5 flex items-center justify-center bg-white/90 border border-charcoal/5 shadow-xs rounded-full z-10 scale-102">
                          {k.moodSticker}
                        </span>
                      )}
                    </div>
 
                    {/* Captions and stickers overlays */}
                    <div className="space-y-2 pt-2.5">
                      <input
                        type="text"
                        value={k.caption}
                        onChange={(e) => handleUpdateKeepsakeCaption(idx, e.target.value)}
                        placeholder="Add a caption..."
                        className="w-full bg-transparent border-0 border-b border-dashed border-charcoal/10 text-[10px] text-charcoal text-center placeholder-charcoal/30 outline-none focus:border-amber py-0.5"
                      />
 
                      {/* Small Sticker Selection row */}
                      <div className="flex justify-center gap-1">
                        {['🌸', '✨', '🌿', '⚡', '💛'].map((s) => (
                          <button
                            key={s}
                            onClick={() => handleSelectKeepsakeSticker(idx, s)}
                            className={`h-4.5 w-4.5 rounded-full flex items-center justify-center text-[10px] bg-white border transition-all ${
                              k.moodSticker === s ? 'border-amber scale-105 bg-amber/5' : 'border-charcoal/10'
                            }`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>
 
                    {/* Keepsake Delete card badge */}
                    <button
                      onClick={() => handleRemoveKeepsake(idx)}
                      className="absolute -top-1.5 -right-1.5 bg-red-100 border border-red-200 text-red-600 rounded-full h-5 w-5 flex items-center justify-center text-[10px] font-bold hover:bg-red-200 transition-all opacity-80 hover:opacity-100 cursor-pointer"
                    >
                      ×
                    </button>
                  </div>
                )
              })
            )}
 
            {/* End Card upload box if keepsakes exist */}
            {keepsakes.length > 0 && (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="bg-white/20 border border-dashed border-charcoal/20 hover:border-amber w-44 h-48 rounded-xs flex flex-col items-center justify-center text-center p-4 cursor-pointer group opacity-60 hover:opacity-100 hover:scale-102 transition-all shrink-0"
              >
                <span className="text-xl text-charcoal/40 group-hover:text-amber transition-colors select-none">+</span>
                <span className="text-[9px] font-bold tracking-wider text-charcoal/40 uppercase mt-1 group-hover:text-amber transition-colors">Add Memory</span>
              </div>
            )}
          </div>
        </section>

        {/* ✨ SECTION 3: TODAY IN SNAPSHOTS ✨ (NEW) */}
        <section className="space-y-4 text-left">
          <div className="space-y-1">
            <h3 className="text-xl font-serif text-charcoal font-semibold flex items-center gap-2">
              <span>✨</span> Today's Snapshots
            </h3>
            <p className="text-xs text-charcoal/50 italic">The moments, wins, realizations, and memories that shaped this day.</p>
          </div>

          <div className="space-y-3 bg-white/40 border border-white/35 backdrop-blur-xl rounded-2xl p-4 shadow-[0_10px_30px_rgba(192,185,221,0.06)]">
            {/* Type selector */}
            <div className="flex flex-wrap gap-2">
              {SNAPSHOT_TYPES.map((t) => {
                const active = activeSnapshotType === t.label
                return (
                  <button
                    key={t.label}
                    onClick={() => setActiveSnapshotType(t.label)}
                    className={`text-[10px] font-bold tracking-wider px-3 py-1.5 rounded-lg uppercase transition-colors flex items-center gap-1 ${
                      active ? 'bg-charcoal text-[#FAF9F6]' : 'bg-white/50 text-charcoal/50 hover:bg-white'
                    }`}
                  >
                    <span>{t.emoji}</span>
                    <span>{t.label}</span>
                  </button>
                )
              })}
            </div>

            {/* Input field */}
            <div className="flex gap-2">
              <input
                type="text"
                value={snapshotInput}
                onChange={(e) => setSnapshotInput(e.target.value)}
                maxLength={120}
                placeholder="What happened? Max 120 characters..."
                className="w-full bg-white/40 border border-charcoal/10 rounded-xl px-3 py-2 text-xs text-charcoal placeholder-charcoal/30 outline-none focus:border-amber focus:bg-white transition-all"
              />
              <button
                onClick={handleAddSnapshot}
                className="bg-charcoal text-[#FAF9F6] text-xs px-4 py-2 rounded-xl hover:bg-charcoal/90 transition-colors uppercase font-bold tracking-wider shrink-0"
              >
                Add
              </button>
            </div>
          </div>

          {/* Render snapshots list as cards */}
          {snapshots.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {snapshots.map((s, idx) => {
                const icon = SNAPSHOT_TYPES.find(t => t.label === s.type)?.emoji || '✨'
                return (
                  <div
                    key={idx}
                    className="bg-white/50 border border-charcoal/5 shadow-xs rounded-xl p-3.5 flex justify-between items-start text-xs leading-relaxed animate-fadeIn group relative"
                  >
                    <div className="space-y-0.5">
                      <span className="text-[10px] font-bold text-amber flex items-center gap-1 uppercase select-none">
                        <span>{icon}</span>
                        <span>{s.type}</span>
                      </span>
                      <p className="text-charcoal/80 font-light">{s.content}</p>
                    </div>

                    <button
                      onClick={() => setSnapshots(snapshots.filter((_, i) => i !== idx))}
                      className="text-red-400 hover:text-red-600 px-1.5 text-base font-semibold select-none shrink-0"
                    >
                      ×
                    </button>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        {/* 💡 SECTION 4: WHAT I LEARNED 💡 */}
        <section className="space-y-4 text-left">
          <div className="space-y-1">
            <h3 className="text-xl font-serif text-charcoal font-semibold flex items-center gap-2">
              <span>💡</span> What I Learned
            </h3>
            <p className="text-xs text-charcoal/50 italic">What lesson or truth revealed itself today?</p>
          </div>
          
          <textarea
            value={whatILearned}
            onChange={(e) => setWhatILearned(e.target.value)}
            rows={3}
            placeholder="What did you learn today? A new insight, a simple lesson, or something you want to remember..."
            className="w-full bg-[#f5e6d2]/40 border-0 rounded-2xl p-4 text-sm text-charcoal placeholder-charcoal/30 outline-none focus:ring-1 focus:ring-amber/30 transition-all resize-none shadow-xs font-serif italic"
          />
        </section>

        {/* ✨ SECTION 5: DAILY AFFIRMATIONS ✨ */}
        <section className="space-y-4 text-left">
          <div className="space-y-1">
            <h3 className="text-xl font-serif text-charcoal font-semibold flex items-center gap-2">
              <span>✨</span> Daily Affirmations
            </h3>
            <p className="text-xs text-charcoal/50 italic">What belief are you strengthening today?</p>
          </div>

          {/* Affirmations Input */}
          <div className="flex gap-2">
            <input
              type="text"
              value={affirmationInput}
              onChange={(e) => setAffirmationInput(e.target.value)}
              placeholder="Write an affirmation or gentle reminder..."
              className="w-full bg-white/40 border border-charcoal/10 rounded-xl px-4 py-2.5 text-xs outline-none text-charcoal placeholder-charcoal/30 focus:border-amber focus:bg-white transition-all"
            />
            <button
              onClick={handleAddAffirmation}
              className="bg-charcoal text-[#FAF9F6] text-xs px-5 py-2.5 rounded-xl hover:bg-charcoal/90 transition-colors uppercase font-bold tracking-wider shrink-0"
            >
              Add →
            </button>
          </div>

          {/* Grid render cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {affirmations.length === 0 ? (
              // Muted default placeholder card
              <div
                className="bg-gradient-to-r from-[rgba(230,210,240,0.3)] to-[rgba(245,225,230,0.3)] border border-dashed border-charcoal/10 rounded-xl p-4 flex items-center justify-center text-center opacity-40 h-16 w-full select-none"
              >
                <p className="text-xs font-serif italic text-charcoal/70 leading-none">
                  "I am becoming who I was always meant to be."
                </p>
              </div>
            ) : (
              affirmations.map((aff, idx) => (
                <div
                  key={idx}
                  className="bg-gradient-to-br from-[rgba(230,210,240,0.5)] to-[rgba(245,225,230,0.5)] border border-[rgba(200,180,220,0.3)] rounded-xl p-4 relative flex items-center justify-center text-center shadow-xs animate-fadeIn hover:-translate-y-0.5 transition-all group min-h-16"
                >
                  <p className="text-xs font-serif italic text-charcoal/95 px-4 font-semibold leading-relaxed">
                    "{aff}"
                  </p>
                  
                  {/* Delete button visible on card hover */}
                  <button
                    onClick={() => handleRemoveAffirmation(idx)}
                    className="absolute top-2 right-2 text-charcoal/40 hover:text-red-500 text-[10px] font-bold select-none h-4.5 w-4.5 rounded-full flex items-center justify-center border border-charcoal/5 hover:bg-red-50"
                  >
                    ×
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        {/* 🌑 SECTION 6: EXTRA PROMPTS 🌑 (Collapsible, closed by default) */}
        <section className="space-y-4 text-left border-t border-charcoal/5 pt-6">
          <button
            onClick={() => setShowExtraPrompts(!showExtraPrompts)}
            className="flex items-center gap-1 text-[11px] font-bold tracking-widest text-charcoal/40 hover:text-charcoal uppercase select-none font-sans"
          >
            <span>{showExtraPrompts ? '﹀' : '＞'}</span>
            <span>More Reflections (Shadow Work, Habits, Goals)</span>
          </button>

          {showExtraPrompts && (
            <div className="space-y-6 pt-3 animate-fadeIn">
              
              {/* 🌑 Shadow Work */}
              <div className="space-y-2">
                <span className="text-[10px] font-bold tracking-[0.15em] text-[#C4A882] uppercase flex items-center gap-1">
                  <span>🌑</span> Shadow Work: Acknowledging what was difficult today
                </span>
                
                <div className="bg-[#2C2C29]/5 border border-charcoal/5 rounded-2xl p-4 space-y-3">
                  <div className="flex gap-2 items-center">
                    <span className="text-xs text-charcoal/50 font-light">Primary feeling:</span>
                    <select
                      value={shadowEmotion}
                      onChange={(e) => setShadowEmotion(e.target.value)}
                      className="bg-white/50 border border-charcoal/10 rounded-lg px-3 py-1 text-xs text-charcoal outline-none focus:border-amber"
                    >
                      {['fear', 'loneliness', 'comparison', 'pressure', 'excitement', 'anger', 'hope', 'overwhelm'].map(emo => (
                        <option key={emo} value={emo}>{emo.toUpperCase()}</option>
                      ))}
                    </select>
                  </div>
                  <p className="text-xs font-serif italic text-charcoal/50 mb-1">Prompt: "{shadowPromptText}"</p>
                  <textarea
                    value={shadowReflection}
                    onChange={(e) => setShadowReflection(e.target.value)}
                    rows={2}
                    placeholder="What was difficult, and how did it make you feel?"
                    className="w-full bg-white/40 border-0 rounded-xl p-3.5 text-xs text-charcoal placeholder-charcoal/30 outline-none resize-none font-serif italic shadow-xs"
                  />
                </div>
              </div>

              {/* 🧩 Pattern Intelligence */}
              <div className="space-y-2">
                <span className="text-[10px] font-bold tracking-[0.15em] text-[#8AAB84] uppercase flex items-center gap-1">
                  <span>🧩</span> Daily Habits & Rhythm
                </span>
                <textarea
                  value={patternReflection}
                  onChange={(e) => setPatternReflection(e.target.value)}
                  rows={2}
                  placeholder="What habits, patterns, or distractions did you notice today?"
                  className="w-full bg-[#8AAB84]/5 border-0 rounded-2xl p-4 text-xs text-charcoal placeholder-charcoal/30 outline-none resize-none shadow-xs"
                />
              </div>

              {/* 👑 Identity Analysis checklist */}
              <div className="space-y-2">
                <span className="text-[10px] font-bold tracking-[0.15em] text-[#D4AF37] uppercase flex items-center gap-1">
                  <span>🌸</span> Proof I'm Growing: Small wins
                </span>

                <div className="bg-amber-50/15 border border-amber/10 rounded-2xl p-4 space-y-3">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={proofInput}
                      onChange={(e) => setProofInput(e.target.value)}
                      placeholder="Record a little win or progress..."
                      className="w-full bg-white/40 border border-charcoal/10 rounded-lg px-3 py-1.5 text-xs outline-none text-charcoal placeholder-charcoal/30 focus:border-amber focus:bg-white transition-all"
                    />
                    <button
                      onClick={handleAddProof}
                      className="bg-charcoal text-[#FAF9F6] text-xs px-4 py-1.5 rounded-lg hover:bg-charcoal/90 transition-colors uppercase font-bold tracking-wider shrink-0"
                    >
                      Log
                    </button>
                  </div>

                  {proofs.length > 0 && (
                    <div className="space-y-1.5">
                      {proofs.map((proof, pIdx) => (
                        <div key={pIdx} className="flex justify-between items-center bg-white/60 border border-amber/10 px-3 py-1.5 rounded-xl text-xs text-charcoal animate-fadeIn">
                          <span className="flex items-center gap-2 font-light">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#D4AF37]"></span>
                            {proof}
                          </span>
                          <button onClick={() => handleRemoveProof(pIdx)} className="text-red-400 hover:text-red-600 font-semibold px-1 select-none">
                            &times;
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* 💭 Emotional Analysis */}
              <div className="space-y-2">
                <span className="text-[10px] font-bold tracking-[0.15em] text-[#80A1D4] uppercase flex items-center gap-1">
                  <span>💭</span> Under the Surface: What was unsaid
                </span>
                <textarea
                  value={emotionalReflection}
                  onChange={(e) => setEmotionalReflection(e.target.value)}
                  rows={2}
                  placeholder="Is there anything else you want to get off your chest?"
                  className="w-full bg-white/50 border-0 rounded-2xl p-4 text-xs text-charcoal placeholder-charcoal/30 outline-none resize-none shadow-xs font-serif italic"
                />
              </div>

            </div>
          )}
        </section>

        {/* SAVE TRIGGER BUTTON */}
        <div className="pt-6">
          <button
            onClick={handleCloseTodayChapter}
            disabled={isSaving}
            className="w-full bg-charcoal hover:bg-charcoal/95 text-[#FAF9F6] text-sm font-serif tracking-[0.1em] py-4 rounded-xl shadow-xl transition-all duration-300 transform active:scale-99 flex items-center justify-center gap-2 select-none"
          >
            {isSaving ? (
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-[#FAF9F6] border-t-transparent"></div>
            ) : (
              <>
                <span>Close Today's Chapter →</span>
              </>
            )}
          </button>
        </div>

        {/* 🔮 DYNAMIC AI REFLECTION LAYER 🔮 (Appears only after save) */}
        {(showReflection || aiReflection) && (
          <div id="reflection-layer" className="pt-10 space-y-8 animate-fadeIn text-left">
            
            {/* Visual separating line */}
            <div className="flex flex-col items-center py-6">
              <div className="flex items-center gap-4 w-full">
                <div className="h-px bg-charcoal/10 flex-1"></div>
                <span className="font-serif italic text-xs tracking-[0.25em] text-[#C4A882] uppercase select-none">✦ Your Reflection ✦</span>
                <div className="h-px bg-charcoal/10 flex-1"></div>
              </div>
            </div>

            {loadingAI ? (
              // Soft pulsing skeletal loading state
              <div className="space-y-6 py-6 animate-pulse">
                <div className="h-4 bg-charcoal/5 rounded-full w-1/3"></div>
                <div className="space-y-2">
                  <div className="h-3.5 bg-charcoal/5 rounded-full w-full"></div>
                  <div className="h-3.5 bg-charcoal/5 rounded-full w-5/6"></div>
                  <div className="h-3.5 bg-charcoal/5 rounded-full w-4/5"></div>
                </div>
              </div>
            ) : aiReflection ? (
              <div className="space-y-8 animate-fadeIn">
                
                {/* Theme Title */}
                {aiReflection.theme && (
                  <div className="space-y-1 text-center py-2">
                    <span className="text-[9px] font-bold tracking-[0.25em] text-amber uppercase block">TODAY'S THEME</span>
                    <h2 className="text-3xl md:text-4xl font-serif text-charcoal font-light italic leading-tight">
                      "🌟 {aiReflection.theme}"
                    </h2>
                  </div>
                )}

                {/* Section 1: Guidance From Today */}
                <div className="space-y-2.5">
                  <span className="text-[10px] font-bold tracking-[0.2em] text-[#C4A882] uppercase flex items-center gap-1.5 select-none">
                    <span>🔮</span> Guidance From Today
                  </span>
                  
                  {/* Soft cream card, no hard borders */}
                  <div className="bg-[#F7F4EA]/45 border border-white/30 backdrop-blur-md rounded-2xl p-5 shadow-xs">
                    <p className="text-sm font-light text-charcoal/80 leading-[1.8] whitespace-pre-line text-left">
                      {aiReflection.guidance}
                    </p>
                  </div>
                </div>

                {/* Section 2: Growth Pattern */}
                {aiReflection.growthPattern && (
                  <div className="space-y-1 pt-1 text-left">
                    <span className="text-[10px] font-bold tracking-[0.2em] text-[#8AAB84] uppercase flex items-center gap-1.5 select-none">
                      <span>🌿</span> Growth Pattern
                    </span>
                    <p className="text-sm font-serif italic text-charcoal/60 pl-2 leading-relaxed">
                      "{aiReflection.growthPattern}"
                    </p>
                  </div>
                )}

                {/* Section 3: Tomorrow's Invitation */}
                {aiReflection.tomorrowsInvitation && (
                  <div className="space-y-2.5 text-left">
                    <span className="text-[10px] font-bold tracking-[0.2em] text-[#80A1D4] uppercase flex items-center gap-1.5 select-none">
                      <span>✨</span> Tomorrow's Invitation
                    </span>
                    
                    {/* Soft amber card pill */}
                    <div className="bg-[#f5e6d2]/50 border border-white/20 rounded-2xl p-4 text-center max-w-md">
                      <p className="text-xs font-serif italic text-charcoal/90 leading-relaxed">
                        "{aiReflection.tomorrowsInvitation}"
                      </p>
                    </div>
                  </div>
                )}

                {/* Section 4: Gentle Affirmation */}
                {aiReflection.gentleAffirmation && (
                  <div className="bg-pink-100/30 border border-pink-200/10 rounded-2xl p-5 text-center max-w-lg mx-auto shadow-xs">
                    <span className="text-[9px] font-bold tracking-[0.2em] text-pink-500 uppercase block mb-1.5 select-none">GENTLE AFFIRMATION</span>
                    <p className="text-lg font-serif italic text-charcoal/90 leading-relaxed">
                      "{aiReflection.gentleAffirmation}"
                    </p>
                  </div>
                )}

                {/* Section 5: Future Self Letter */}
                {aiReflection.futureSelfLetter && (
                  <div className="bg-white/45 border border-white/35 backdrop-blur-md rounded-2xl p-5 space-y-2 text-left max-w-xl mx-auto shadow-xs border-l-4 border-l-[#D4AF37]">
                    <span className="text-[10px] font-bold tracking-[0.2em] text-[#D4AF37] uppercase flex items-center gap-1 select-none">
                      <span>📜</span> Letter From Your Future Self
                    </span>
                    <p className="text-sm font-serif italic text-charcoal/80 leading-relaxed">
                      "{aiReflection.futureSelfLetter}"
                    </p>
                  </div>
                )}

                {/* Collapsible drawer: GO DEEPER */}
                <div className="pt-6 border-t border-charcoal/5 space-y-4">
                  <div className="text-center">
                    <button
                      onClick={() => setShowGoDeeper(!showGoDeeper)}
                      className="text-xs font-bold tracking-widest text-charcoal/40 hover:text-charcoal uppercase select-none font-sans"
                    >
                      {showGoDeeper ? '﹀ Collapsible: Go Deeper' : '＞ Collapsible: Go Deeper'}
                    </button>
                  </div>

                  {showGoDeeper && (
                    <div className="space-y-4 pt-2 animate-fadeIn">
                      
                      {/* Shadow work card */}
                      {aiReflection.shadowPrompt && (
                        <div className="bg-[#2C2C29]/90 border border-white/5 text-[#FAF9F6] rounded-2xl p-5 shadow-xl space-y-1">
                          <span className="text-[9px] font-bold tracking-[0.2em] text-[#D4AF37] uppercase select-none">🌑 SHADOW INQUIRY</span>
                          <p className="text-sm font-serif italic leading-relaxed text-[#FAF9F6]/95">
                            "{aiReflection.shadowPrompt}"
                          </p>
                        </div>
                      )}

                      {/* Pattern intelligence tags */}
                      {aiReflection.patternTags && aiReflection.patternTags.length > 0 && (
                        <div className="space-y-2">
                          <span className="text-[9px] font-bold tracking-[0.2em] text-[#8AAB84] uppercase select-none">Cognitive Pattern Tags</span>
                          <div className="flex flex-wrap gap-1.5">
                            {aiReflection.patternTags.map((tag, tIdx) => (
                              <span key={tIdx} className="bg-[#8AAB84]/15 text-[#8AAB84] border border-[#8AAB84]/20 px-2.5 py-1 rounded-full text-[10px] font-medium uppercase tracking-wider">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Identity Analysis */}
                      {aiReflection.identityNote && (
                        <div className="space-y-1 border-l-2 border-[#D4AF37] pl-3 py-1">
                          <span className="text-[9px] font-bold tracking-[0.25em] text-[#D4AF37] uppercase select-none">Growth Note</span>
                          <p className="text-xs text-charcoal/70 leading-relaxed italic">
                            {aiReflection.identityNote}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Final Workspace Back Button */}
                <div className="pt-8 text-center">
                  <button
                    onClick={onBack}
                    className="bg-charcoal text-[#FAF9F6] text-xs font-bold tracking-widest px-8 py-3.5 rounded-xl hover:bg-charcoal/90 uppercase shadow-md transition-all select-none"
                  >
                    Done · Return to Today
                  </button>
                </div>

              </div>
            ) : (
              <p className="text-xs text-charcoal/40 italic text-center py-4 select-none">Reflection data failed to synchronize. Please check server logs.</p>
            )}

          </div>
        )}

      </main>
    </div>
  )
}
