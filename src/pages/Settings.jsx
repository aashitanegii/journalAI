import React, { useState, useEffect } from 'react'
import useEntry from '../hooks/useEntry'
import { useAuth } from '../context/AuthContext'

export default function Settings() {
  const { operatingMode, setOperatingMode, entries } = useEntry()
  const { user, logout, updateProfile } = useAuth()

  // Local state for Onboarding Fields editing
  const [displayName, setDisplayName] = useState(user?.displayName || user?.name || 'Friend')
  const [currentFocus, setCurrentFocus] = useState(user?.currentFocus || '')
  const [biggestChallenge, setBiggestChallenge] = useState(user?.biggestChallenge || '')
  const [desiredIdentity, setDesiredIdentity] = useState(user?.desiredIdentity || '')
  const [newGoal, setNewGoal] = useState('')
  const [goals, setGoals] = useState(user?.goals || [])

  // State for dynamic identity score details
  const [scoreDetails, setScoreDetails] = useState({ identityScore: 0, proofCount: 0, currentStreak: 0 })
  const [saving, setSaving] = useState(false)

  // Fetch identity score on mount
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
  }, [entries])

  // Sync operating mode to database profile on change
  const handleModeSelect = async (modeName) => {
    setOperatingMode(modeName)
    try {
      await updateProfile({
        operatingMode: modeName
      })
    } catch (err) {
      console.error('Failed to save operating mode in profile:', err)
    }
  }

  const handleAddGoal = (e) => {
    if (e.key === 'Enter' || e.type === 'click') {
      e.preventDefault()
      if (newGoal.trim() && !goals.includes(newGoal.trim())) {
        setGoals([...goals, newGoal.trim()])
        setNewGoal('')
      }
    }
  }

  const handleRemoveGoal = (index) => {
    setGoals(goals.filter((_, i) => i !== index))
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await updateProfile({
        displayName: displayName.trim(),
        currentFocus: currentFocus.trim(),
        biggestChallenge: biggestChallenge.trim(),
        desiredIdentity: desiredIdentity.trim(),
        goals
      })
      alert('Your reflection profile has been saved 🌸')
    } catch (err) {
      console.error(err)
      alert(err.message || 'Updates failed. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const handleExport = () => {
    if (!entries.length) {
      alert('No entries to export.')
      return
    }
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(entries, null, 2))
    const downloadAnchor = document.createElement('a')
    downloadAnchor.setAttribute("href", dataStr)
    downloadAnchor.setAttribute("download", `havendew_journal_export_${new Date().toISOString().split('T')[0]}.json`)
    document.body.appendChild(downloadAnchor)
    downloadAnchor.click()
    downloadAnchor.remove()
  }

  const modes = [
    { name: '🛠 Builder Mode', desc: 'For creating, coding, and making progress.' },
    { name: '📚 Study Mode', desc: 'For exams, learning, and deep focus.' },
    { name: '🌸 Reset Mode', desc: 'For rest, recovery, and taking care of yourself.' },
    { name: '💰 Career Mode', desc: 'For opportunities, applications, and growth.' }
  ]

  return (
    <div className="min-h-screen bg-transparent text-charcoal px-6 pb-24 pt-6 md:px-8 max-w-4xl mx-auto space-y-8 animate-fadeIn text-left">
      
      {/* Header */}
      <div className="space-y-1 text-left">
        <span className="font-handwritten text-xl text-amber leading-none block">🌱 About You</span>
        <div className="flex items-center gap-2 pt-1">
          <h1 className="text-[28px] md:text-[32px] font-serif font-light text-charcoal">Who are you becoming?</h1>
          <svg className="w-5 h-5 text-[#75C9C8] animate-pulse shrink-0" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 3 C12 8.5 15.5 12 21 12 C15.5 12 12 15.5 12 21 C12 15.5 8.5 12 3 12 C8.5 12 12 8.5 12 3 Z" />
          </svg>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        
        {/* Left Side: Polaroid Preview & Score (Col span 1) */}
        <div className="space-y-6 md:col-span-1">
          {/* Polaroid Scrapbook Profile Card */}
          <div className="relative bg-white border border-charcoal/10 shadow-lg p-4 pb-8 rounded-sm transform -rotate-1 flex flex-col justify-between select-none">
            <div 
              style={{
                width: '60px',
                height: '8px',
                background: 'linear-gradient(90deg, rgba(196,168,130,0.6), rgba(212,175,55,0.4))',
                borderRadius: '2px',
                position: 'absolute',
                top: '-4px',
                left: '50%',
                transform: 'translateX(-50%)',
                zIndex: 10
              }} 
            />
            
            {/* Silhouette/Scrapbook Avatar block */}
            <div className="bg-[#FAF9F6] border border-charcoal/5 w-full h-44 rounded-xs overflow-hidden flex flex-col items-center justify-center relative">
              <span className="text-5xl font-serif text-amber font-light mb-1">
                {displayName.charAt(0).toUpperCase()}
              </span>
              <span className="text-[9px] font-bold tracking-widest text-[#8AAB84] bg-[#8AAB84]/15 px-3 py-1 rounded-full uppercase">
                {desiredIdentity || 'Growing'}
              </span>
            </div>

            {/* Profile text caption */}
            <div className="space-y-2 pt-4 text-center">
              <h3 className="text-xl font-serif italic text-charcoal leading-none">{displayName}</h3>
              <p className="text-[9px] font-bold tracking-wider text-charcoal/40 uppercase block leading-none">
                Established {new Date(user?.createdAt || Date.now()).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
              </p>
            </div>
          </div>

          {/* Identity Score Display Card */}
          <div className="bg-white/45 border border-white/35 backdrop-blur-md rounded-2xl p-5 space-y-3 shadow-sm text-center">
            <span className="text-[9px] font-bold tracking-[0.2em] text-charcoal/45 uppercase block">YOUR JOURNEY</span>
            <div className="flex flex-col justify-center items-center py-2">
              <span className="text-5xl font-serif text-[#D4AF37] font-semibold tracking-wide">
                {scoreDetails.identityScore}
              </span>
              <span className="text-[10px] text-charcoal/50 font-light mt-1.5 animate-fadeIn">
                {scoreDetails.proofCount} moments of growing into yourself
              </span>
            </div>
            <div className="border-t border-charcoal/5 pt-2 flex justify-around text-[10px] text-charcoal/50">
              <div>
                <span className="font-semibold block text-charcoal">{scoreDetails.currentStreak} Days</span>
                <span>Day Streak</span>
              </div>
              <div className="w-px h-6 bg-charcoal/10" />
              <div>
                <span className="font-semibold block text-charcoal">{entries.length} logged</span>
                <span>Total Entries</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Profile Forms (Col span 2) */}
        <div className="space-y-6 md:col-span-2">
          <form onSubmit={handleSaveProfile} className="bg-white/45 border border-white/35 backdrop-blur-md shadow-glass rounded-3xl p-6 md:p-8 space-y-6">
            <h3 className="text-lg font-serif font-semibold text-charcoal border-b border-charcoal/5 pb-2">About You</h3>
            
            {/* Display Name */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold tracking-[0.1em] text-charcoal/50 uppercase">Name</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full bg-white/40 border border-charcoal/10 rounded-xl px-4 py-2.5 text-sm text-charcoal outline-none focus:border-amber focus:bg-white transition-all"
                required
              />
            </div>

            {/* Target Archetype */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold tracking-[0.1em] text-charcoal/50 uppercase">Who are you becoming?</label>
              <input
                type="text"
                value={desiredIdentity}
                onChange={(e) => setDesiredIdentity(e.target.value)}
                className="w-full bg-white/40 border border-charcoal/10 rounded-xl px-4 py-2.5 text-sm text-charcoal outline-none focus:border-amber focus:bg-white transition-all"
                placeholder="Describe the version of yourself you're growing into."
                required
              />
            </div>

            {/* Current Focus */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold tracking-[0.1em] text-charcoal/50 uppercase">What are you focused on right now?</label>
              <textarea
                value={currentFocus}
                onChange={(e) => setCurrentFocus(e.target.value)}
                className="w-full h-18 bg-white/40 border border-charcoal/10 rounded-xl px-4 py-2.5 text-sm text-charcoal outline-none focus:border-amber focus:bg-white resize-none transition-all"
                placeholder="What season of life are you in right now?"
                required
              />
            </div>

            {/* Biggest Challenge */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold tracking-[0.1em] text-charcoal/50 uppercase">What's making life harder lately?</label>
              <textarea
                value={biggestChallenge}
                onChange={(e) => setBiggestChallenge(e.target.value)}
                className="w-full h-18 bg-white/40 border border-charcoal/10 rounded-xl px-4 py-2.5 text-sm text-charcoal outline-none focus:border-amber focus:bg-white resize-none transition-all"
                placeholder="What's getting in your way lately?"
                required
              />
            </div>

            {/* Era strategic targets */}
            <div className="space-y-2">
              <label className="block text-[10px] font-bold tracking-[0.1em] text-charcoal/50 uppercase">Things I'm Working Toward</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newGoal}
                  onChange={(e) => setNewGoal(e.target.value)}
                  onKeyDown={handleAddGoal}
                  placeholder="What are you working toward?..."
                  className="w-full bg-white/40 border border-charcoal/10 rounded-xl px-3 py-2 text-xs outline-none focus:border-amber focus:bg-white"
                />
                <button
                  type="button"
                  onClick={handleAddGoal}
                  className="bg-charcoal text-[#FAF9F6] text-xs px-4 rounded-xl hover:bg-charcoal/90 transition-colors uppercase font-bold tracking-wider"
                >
                  Add
                </button>
              </div>

              {/* Goal tag lists */}
              <div className="flex flex-wrap gap-1.5 pt-1.5">
                {goals.length === 0 ? (
                  <p className="text-[10px] text-charcoal/30 italic">No goals set yet...</p>
                ) : (
                  goals.map((goal, idx) => (
                    <span 
                      key={idx}
                      className="inline-flex items-center gap-1 bg-amber/15 text-charcoal border border-amber/20 px-2.5 py-1 rounded-full text-[10px] font-medium"
                    >
                      {goal}
                      <button
                        type="button"
                        onClick={() => handleRemoveGoal(idx)}
                        className="text-amber hover:text-charcoal font-bold text-[12px] leading-none"
                      >
                        ×
                      </button>
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* Submit btn */}
            <button
              type="submit"
              disabled={saving}
              className="w-full bg-charcoal hover:bg-charcoal/90 text-[#FAF9F6] text-xs font-bold tracking-[0.15em] py-3.5 rounded-xl uppercase shadow-md transition-all flex justify-center items-center"
            >
              {saving ? (
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-[#FAF9F6] border-t-transparent"></div>
              ) : (
                'Save Profile'
              )}
            </button>
          </form>

          {/* Operating Mode Settings */}
          <div className="bg-white/45 border border-white/35 backdrop-blur-md shadow-glass rounded-3xl p-6 md:p-8 space-y-6">
            <h3 className="text-lg font-serif font-semibold text-charcoal border-b border-charcoal/5 pb-2">Journal Preferences</h3>
            
            {/* Operating Mode Selector */}
            <div className="space-y-3">
              <label className="block text-[10px] font-bold tracking-[0.1em] text-charcoal/50 uppercase">Active Mode</label>
              <div className="grid grid-cols-1 gap-2.5">
                {modes.map(mode => {
                  const active = operatingMode === mode.name
                  return (
                    <button
                      key={mode.name}
                      type="button"
                      onClick={() => handleModeSelect(mode.name)}
                      className={`text-left p-4 rounded-xl border transition-all duration-300 ${
                        active
                          ? 'bg-[#1E1E1B] text-[#FAF9F6] border-[#1E1E1B] shadow-md scale-[1.01]'
                          : 'bg-white/40 border-charcoal/10 hover:bg-white text-charcoal'
                      }`}
                    >
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xs font-semibold">{mode.name}</span>
                        {active && <span className="h-1.5 w-1.5 rounded-full bg-[#D4AF37]"></span>}
                      </div>
                      <p className={`text-[10px] font-light ${active ? 'text-[#FAF9F6]/70' : 'text-charcoal/60'} leading-relaxed`}>
                        {mode.desc}
                      </p>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Actions */}
            <div className="border-t border-charcoal/5 pt-6 flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleExport}
                className="flex-1 bg-white border border-charcoal/20 text-charcoal hover:bg-charcoal/5 text-xs font-bold tracking-[0.1em] py-3.5 rounded-xl uppercase transition-all flex items-center justify-center gap-1.5 shadow-sm"
              >
                <svg className="h-4 w-4 text-charcoal/60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Export Reflections (JSON)
              </button>
              <button
                onClick={logout}
                className="flex-1 bg-red-50 border border-red-200 text-red-600 hover:bg-red-100 text-xs font-bold tracking-[0.1em] py-3.5 rounded-xl uppercase transition-all shadow-sm"
              >
                Log Out
              </button>
            </div>
          </div>
        </div>

      </div>

    </div>
  )
}
