import React, { useState, useEffect } from 'react'
import useEntry from '../hooks/useEntry'
import BentoCard from '../components/BentoCard'
import MoodRail from '../components/MoodRail'
import { useAuth } from '../context/AuthContext'

export default function Dashboard({ setActiveTab, onBeginEntry }) {
  const { user } = useAuth()
  const { todayEntry, previousEntry, saveEntry, entries } = useEntry()

  // Local state for dashboard elements syncing to today's entry
  const [intention, setIntention] = useState('')
  const [nonNegotiables, setNonNegotiables] = useState(['', '', ''])
  const [mood, setMood] = useState('')
  const [quickProof, setQuickProof] = useState('')
  const [proofs, setProofs] = useState([])
  const [scoreDetails, setScoreDetails] = useState({ identityScore: 0, proofCount: 0, currentStreak: 0 })
  const [weeklyTheme, setWeeklyTheme] = useState('')

  // Fetch identity score on mount or entries update
  useEffect(() => {
    const fetchScore = async () => {
      const API_URL = import.meta.env.PROD ? '' : (import.meta.env.VITE_API_URL || 'http://localhost:5000')
      const storedToken = localStorage.getItem('sovereign_token')
      try {
        const res = await fetch(`${API_URL}/api/havendew/identity-score`, {
          headers: { 'Authorization': `Bearer ${storedToken}` }
        })
        if (res.ok) {
          const data = await res.json()
          setScoreDetails(data)
        }
      } catch (err) {
        console.error('Failed to fetch identity score:', err)
      }
    }
    fetchScore()
  }, [todayEntry, entries])

  // Fetch latest weekly report theme
  useEffect(() => {
    const fetchLatestReport = async () => {
      const API_URL = import.meta.env.PROD ? '' : (import.meta.env.VITE_API_URL || 'http://localhost:5000')
      const storedToken = localStorage.getItem('sovereign_token')
      try {
        const res = await fetch(`${API_URL}/api/reflect/weekly-report/latest`, {
          headers: { 'Authorization': `Bearer ${storedToken}` }
        })
        if (res.ok) {
          const data = await res.json()
          if (data && data.weeklyTheme) {
            setWeeklyTheme(data.weeklyTheme)
          }
        }
      } catch (err) {
        console.error('Failed to fetch latest weekly report:', err)
      }
    }
    fetchLatestReport()
  }, [entries])

  // Load from todayEntry when available
  useEffect(() => {
    if (todayEntry) {
      setIntention(todayEntry.innerCompass?.intuitiveReflection || '')
      setMood(todayEntry.moodToken || '')
      setProofs(todayEntry.identityProofVault || [])

      if (todayEntry.abundanceReset && todayEntry.abundanceReset.length > 0) {
        // pre-fill from abundance if needed, but non-negotiables specifically are mapped
      }
    }
  }, [todayEntry])

  // Simple auto-saver for simple dashboard fields
  const handleSaveDashboardFields = async (updatedMood = mood, updatedIntention = intention, updatedProofs = proofs) => {
    const payload = {
      moodToken: updatedMood || undefined,
      innerCompass: {
        intuitiveReflection: updatedIntention,
        symbolicMeaning: todayEntry?.innerCompass?.symbolicMeaning || '',
        seasonAnalysis: todayEntry?.innerCompass?.seasonAnalysis || ''
      },
      identityProofVault: updatedProofs,
      narrativeChamber: {
        rawLog: todayEntry?.narrativeChamber?.rawLog || 'Draft entry started from Dashboard.',
        chaosVenting: todayEntry?.narrativeChamber?.chaosVenting || '',
        elegantRewrite: todayEntry?.narrativeChamber?.elegantRewrite || ''
      }
    }
    await saveEntry(payload)
  }

  const handleMoodSelect = (selectedMood) => {
    setMood(selectedMood)
    handleSaveDashboardFields(selectedMood, intention, proofs)
  }

  const handleIntentionBlur = () => {
    handleSaveDashboardFields(mood, intention, proofs)
  }

  const handleNonNegotiableChange = (index, value) => {
    const next = [...nonNegotiables]
    next[index] = value
    setNonNegotiables(next)
    // Optional: save in local draft or merge into today's strategic goals
  }

  const handleAddQuickProof = () => {
    if (!quickProof.trim()) return
    const nextProofs = [...proofs, quickProof.trim()]
    setProofs(nextProofs)
    setQuickProof('')
    handleSaveDashboardFields(mood, intention, nextProofs)
  }

  // Calculate Anti-Waste Metrics
  const meaningfulCount = todayEntry?.antiWasteMetrics?.meaningfulActions?.length || 0
  const avoidanceCount = todayEntry?.antiWasteMetrics?.avoidanceBehaviors?.length || 0
  const efficiencyScore = todayEntry?.antiWasteMetrics?.efficiencyScore || 0

  // Soul Report status
  const reportsCount = entries.filter(e => e.weeklyReportGenerated).length
  const soulReportReady = entries.length >= 7

  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric'
  }).toUpperCase()

  const latestReflection = todayEntry?.aiReflection || previousEntry?.aiReflection || entries[0]?.aiReflection
  const hasData = entries && entries.length > 0
  const finalEraTitle = hasData ? (weeklyTheme || user?.desiredIdentity || user?.currentFocus || 'Builder Era') : 'Day One'
  const finalSentence = hasData 
    ? (latestReflection?.gentleAffirmation || latestReflection?.tomorrowsInvitation || latestReflection?.guidance || "You're learning that progress comes from execution, not preparation.") 
    : 'Every sovereign story starts somewhere.'
  const finalStreak = hasData ? (scoreDetails.currentStreak || 1) : 1
  const motivationalPhrases = [
    `Day ${finalStreak} of showing up 🌸`,
    "You're doing better than you think.",
    "Small steps still count.",
    "Keep going. You're building something.",
    "Today's page is waiting for you.",
    "One honest entry at a time."
  ]
  const finalDayLine = motivationalPhrases[new Date().getDate() % motivationalPhrases.length]

  const getGreeting = () => {
    const hours = new Date().getHours()
    if (hours < 12) return 'Good Morning'
    if (hours < 17) return 'Good Afternoon'
    return 'Good Evening'
  }

  return (
    <div className="min-h-screen bg-transparent text-charcoal px-6 pb-24 pt-6 md:px-8 max-w-4xl mx-auto space-y-6 animate-fadeIn font-sans">
      
      {/* Top Banner */}
      <div className="space-y-1 text-left">
        <p className="font-handwritten text-2xl text-amber leading-none">{formattedDate}</p>
        <h2 className="text-xl font-serif text-charcoal tracking-wide mt-1">
          {getGreeting()}, {user?.displayName || user?.name || 'Friend'} 🌸
        </h2>
        <p className="text-xs text-[#362E2E]/45 tracking-wider uppercase font-semibold select-none pt-0.5">
          What do you want to remember about today?
        </p>
      </div>

      {/* Current Era Affirmation Banner Card */}
      <div 
        className="border rounded-2xl p-5 text-left relative overflow-hidden transition-all duration-300 hover:shadow-md"
        style={{
          backgroundColor: 'rgba(220, 232, 218, 0.6)',
          borderColor: 'rgba(130, 170, 120, 0.25)'
        }}
      >
        <div className="washi-tape-left" />
        <div className="space-y-2.5">
          <span className="text-[10px] font-bold tracking-[0.25em] text-[#C4A882] uppercase block select-none">
            🌸 THIS SEASON
          </span>
          <h3 className="text-[22px] font-serif text-[#362E2E] font-semibold leading-tight">
            {finalEraTitle}
          </h3>
          <p className="text-[13px] text-[#362E2E]/60 italic font-light font-serif leading-relaxed">
            "{finalSentence}"
          </p>
          <div className="pt-2 border-t border-[#362E2E]/5 flex items-center justify-between">
            <span className="text-[11px] text-[#362E2E]/40 font-medium tracking-wider uppercase font-sans select-none">
              {finalDayLine}
            </span>
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#8AAB84] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#8AAB84]"></span>
            </span>
          </div>
        </div>
      </div>

      {/* 📖 TODAY'S CHAPTER HERO (MOST PROMINENT CORE ACTION) */}
      <BentoCard type="glass" className="border-l-4 border-l-amber space-y-4 text-left">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold tracking-[0.2em] text-[#C4A882] uppercase">Core Action</span>
            <h3 className="text-xl md:text-2xl font-serif text-charcoal font-semibold">Today's Chapter</h3>
          </div>
          <span className="text-2xl select-none">📖</span>
        </div>

        {todayEntry && todayEntry.narrativeChamber?.rawLog ? (
          <div className="space-y-2">
            <p className="text-[11px] font-bold text-[#8AAB84] uppercase tracking-wider">Your daily log is active ✓</p>
            <p className="text-xs text-charcoal/70 leading-relaxed font-serif italic max-w-xl">
              "{todayEntry.narrativeChamber.rawLog.length > 160 
                ? `${todayEntry.narrativeChamber.rawLog.substring(0, 160)}...` 
                : todayEntry.narrativeChamber.rawLog}"
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-[11px] font-bold text-charcoal/40 uppercase tracking-wider">Your page is waiting for you 🌸</p>
            <p className="text-xs text-charcoal/50 leading-relaxed font-light max-w-xl">
              Take a few minutes for yourself. What's been on your mind today?
            </p>
          </div>
        )}

        {/* 52px Prominent High-Contrast Primary CTA Button */}
        <button
          onClick={() => onBeginEntry()}
          className="w-full bg-charcoal hover:bg-charcoal/95 text-[#FAF9F6] text-xs font-serif font-bold tracking-widest h-[52px] rounded-xl shadow-xl transition-all duration-300 transform active:scale-99 flex items-center justify-center gap-2 select-none mt-2"
        >
          {todayEntry && todayEntry.narrativeChamber?.rawLog ? (
            <>
              <span>Continue Today's Chapter →</span>
            </>
          ) : (
            <>
              <span>Begin Reflection →</span>
            </>
          )}
        </button>
      </BentoCard>

      {/* Grid Layout below Hero */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Card 1: Current Energy (Mood Rail integrated inside) */}
        <BentoCard type="glass" className="space-y-4 text-left flex flex-col justify-between">
          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-bold tracking-[0.2em] text-charcoal/45 uppercase">Current Energy</span>
              <span className="text-[10px] bg-charcoal text-[#FAF9F6] px-2 py-0.5 rounded-full font-medium">{mood || 'Calm'}</span>
            </div>
            <p className="text-[10px] text-charcoal/40 font-light leading-relaxed">Update your daily energy alignment below:</p>
          </div>

          <div className="py-2">
            <MoodRail selectedMood={mood} onSelect={handleMoodSelect} />
          </div>

          {mood && (
            <div className="space-y-1.5 pt-2 border-t border-charcoal/5">
              <div className="flex justify-between text-[11px] text-charcoal/50 font-light italic">
                <span>Today's energy: {mood}</span>
                <span>85%</span>
              </div>
              <div className="h-1.5 w-full bg-charcoal/5 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber transition-all duration-700"
                  style={{ width: '85%' }}
                ></div>
              </div>
            </div>
          )}
        </BentoCard>

        {/* Card 2: About You */}
        <BentoCard type="amber" className="space-y-4 border-l-4 border-l-[#D4AF37] text-left flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start">
              <div className="space-y-0.5">
                <span className="text-[10px] font-bold tracking-[0.2em] text-charcoal/50 uppercase">Proof I'm Growing</span>
                <h4 className="text-4xl font-serif text-[#D4AF37] font-semibold">{scoreDetails.identityScore}</h4>
              </div>
              <span className="text-[9px] bg-white/40 text-charcoal/70 px-2 py-0.5 rounded-full border border-amber/15 uppercase font-medium">WINS</span>
            </div>
            
            <div className="space-y-1 mt-3">
              <p className="text-xs font-serif italic text-charcoal/80 leading-relaxed">
                "You recorded {scoreDetails.proofCount} small wins."
              </p>
              <p className="text-[10px] text-charcoal/40 font-light">
                Based on your daily wins, focus, and a {scoreDetails.currentStreak}-day active streak.
              </p>
            </div>
          </div>

          <div className="flex gap-2 pt-2 border-t border-charcoal/5">
            <input
              type="text"
              value={quickProof}
              onChange={(e) => setQuickProof(e.target.value)}
              placeholder="Record a small win or progress..."
              className="w-full bg-white/50 text-[11px] rounded-lg px-3 py-2 outline-none border border-amber/25 text-charcoal placeholder-charcoal/30 focus:border-amber focus:bg-white"
            />
            <button
              onClick={handleAddQuickProof}
              className="bg-charcoal text-[#FAF9F6] text-[11px] px-3.5 py-2 rounded-lg hover:bg-charcoal/90 transition-colors uppercase font-bold tracking-wider"
            >
              Add
            </button>
          </div>
        </BentoCard>

        {/* Card 3: Today's Growth */}
        <BentoCard type="sage" className="flex flex-col justify-between text-left h-48">
          <div>
            <span className="text-[10px] font-bold tracking-[0.2em] text-charcoal/50 uppercase">Today's Progress</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-3xl font-serif text-charcoal font-semibold">{efficiencyScore}%</span>
              <span className="text-xs text-charcoal/50 font-light">Today's Progress</span>
            </div>
          </div>

          <div className="space-y-2 pt-4 border-t border-charcoal/5">
            <div className="flex justify-between text-[11px] text-charcoal/70">
              <span className="flex items-center gap-1.5 font-light">
                <span className="h-2 w-2 rounded-full bg-[#8AAB84]"></span>
                {meaningfulCount} positive choices
              </span>
              <span className="flex items-center gap-1.5 font-light">
                <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse"></span>
                {avoidanceCount} distractions noted
              </span>
            </div>
            <div className="h-2 w-full bg-charcoal/5 rounded-full overflow-hidden flex">
              <div className="bg-[#8AAB84] h-full" style={{ width: `${efficiencyScore}%` }}></div>
              <div className="bg-amber-300 h-full" style={{ width: `${100 - efficiencyScore}%` }}></div>
            </div>
          </div>
        </BentoCard>

        {/* Card 4: Weekly Soul Report Widget */}
        <BentoCard
          type="glass"
          onClick={() => setActiveTab('Reflect')}
          className="flex flex-col justify-between text-left h-48 border-l-4 border-l-[#8AAB84]"
        >
          <div>
            <span className="text-[10px] font-bold tracking-[0.2em] text-[#8AAB84] uppercase">Weekly Reflections</span>
            <h4 className="text-lg font-serif text-charcoal font-semibold mt-2.5">
              Weekly Reflection Letter
            </h4>
            <p className="text-xs text-charcoal/50 font-light mt-1 leading-relaxed">
              {soulReportReady 
                ? 'Your comprehensive, letters-style reflection of your past 7 days is ready.' 
                : `Capturing your daily rhythm. ${7 - entries.length} more entries until your next weekly reflection letter.`}
            </p>
          </div>

          <div className="flex items-center justify-between text-[11px] text-[#8AAB84] tracking-widest font-bold uppercase pt-2 border-t border-charcoal/5">
            <span>Open Weekly Reflections</span>
            <svg className="h-4 w-4 transform transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </BentoCard>

      </div>
    </div>
  )
}
