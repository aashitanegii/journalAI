import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'

export default function Onboarding({ onComplete }) {
  const { updateProfile } = useAuth()
  const [slide, setSlide] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // State values
  const [displayName, setDisplayName] = useState('')
  const [currentFocus, setCurrentFocus] = useState('')
  const [biggestChallenge, setBiggestChallenge] = useState('')
  const [desiredIdentity, setDesiredIdentity] = useState('')
  const [newGoal, setNewGoal] = useState('')
  const [goals, setGoals] = useState([])

  const nextSlide = () => {
    if (slide === 0 && !displayName.trim()) {
      setError('A name is required to set up your profile.')
      return
    }
    if (slide === 1 && !currentFocus.trim()) {
      setError('Please specify your current focus.')
      return
    }
    if (slide === 2 && !biggestChallenge.trim()) {
      setError('Acknowledging your biggest challenge is key to growing through reflection.')
      return
    }
    if (slide === 3 && !desiredIdentity.trim()) {
      setError("Please describe the version of yourself you're growing into.")
      return
    }

    setError('')
    setSlide(slide + 1)
  }

  const prevSlide = () => {
    setError('')
    setSlide(slide - 1)
  }

  const handleAddGoal = (e) => {
    if (e.key === 'Enter' || e.type === 'click') {
      e.preventDefault()
      if (newGoal.trim() && !goals.includes(newGoal.trim())) {
        setGoals([...goals, newGoal.trim()])
        setNewGoal('')
        setError('')
      }
    }
  }

  const handleRemoveGoal = (index) => {
    setGoals(goals.filter((_, i) => i !== index))
  }

  const handleFinish = async () => {
    if (goals.length === 0) {
      setError('Set at least one goal to get started.')
      return
    }

    setLoading(true)
    setError('')
    try {
      await updateProfile({
        displayName: displayName.trim(),
        currentFocus: currentFocus.trim(),
        biggestChallenge: biggestChallenge.trim(),
        desiredIdentity: desiredIdentity.trim(),
        goals
      })
      if (onComplete) {
        onComplete()
      }
    } catch (err) {
      console.error(err)
      setError(err.message || 'Onboarding submission failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Visual Progress Indicator
  const progressPercent = ((slide + 1) / 5) * 100

  return (
    <div className="min-h-screen bg-transparent text-charcoal px-4 py-12 flex flex-col justify-center items-center font-sans overflow-y-auto">
      <div className="w-full max-w-lg bg-white/70 border border-white/90 shadow-glass rounded-3xl p-8 md:p-10 space-y-8 backdrop-blur-md transition-all duration-500 relative">
        
        {/* Top Header */}
        <div className="flex justify-between items-center border-b border-charcoal/5 pb-4">
          <div>
            <p className="text-[11px] md:text-[12px] font-bold tracking-[0.15em] text-amber uppercase">Welcome to Havendew</p>
            <h2 className="text-[10px] md:text-[11px] font-serif italic text-charcoal/60">Let's set up your space</h2>
          </div>
          <span className="text-[11px] md:text-[12px] font-bold tracking-wider text-amber uppercase">Step {slide + 1} of 5</span>
        </div>

        {/* Progress Bar */}
        <div className="h-1 w-full bg-charcoal/5 rounded-full overflow-hidden">
          <div 
            className="h-full bg-amber transition-all duration-500" 
            style={{ width: `${progressPercent}%` }}
          ></div>
        </div>

        {/* Error Callout */}
        {error && (
          <div className="bg-red-50 border border-red-200/50 text-red-600 rounded-xl p-3.5 text-xs text-center font-medium animate-fadeIn">
            {error}
          </div>
        )}

        {/* Slide Content */}
        <div className="min-h-[220px] flex flex-col justify-center animate-fadeIn">
          {slide === 0 && (
            <div className="space-y-4">
              <h3 className="text-[28px] md:text-[32px] font-serif font-light leading-tight text-charcoal">
                What name should we call you? 🌸
              </h3>
              <p className="text-[14px] md:text-[16px] text-charcoal/70 font-normal leading-relaxed">
                Your journal is a safe, private space. Let's start with your name.
              </p>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="E.g. Katherine"
                className="w-full bg-white/40 border border-charcoal/10 rounded-xl px-4 py-3 text-sm text-charcoal outline-none focus:border-amber focus:bg-white transition-all"
                required
                autoFocus
              />
            </div>
          )}
 
          {slide === 1 && (
            <div className="space-y-4">
              <h3 className="text-[28px] md:text-[32px] font-serif font-light leading-tight text-charcoal">
                What is your current focus? 🌱
              </h3>
              <p className="text-[14px] md:text-[16px] text-charcoal/70 font-normal leading-relaxed">
                What season of life are you in right now? Describe your primary projects, learning goals, or current state of mind (e.g. learning to paint, finishing a coding project, taking time to rest).
              </p>
              <textarea
                value={currentFocus}
                onChange={(e) => setCurrentFocus(e.target.value)}
                placeholder="E.g. Building beautiful web experiences, practicing mindfulness..."
                className="w-full h-24 bg-white/40 border border-charcoal/10 rounded-xl px-4 py-3 text-sm text-charcoal outline-none focus:border-amber focus:bg-white resize-none transition-all"
                required
              />
            </div>
          )}
 
          {slide === 2 && (
            <div className="space-y-4">
              <h3 className="text-[28px] md:text-[32px] font-serif font-light leading-tight text-charcoal">
                What's your biggest challenge lately?
              </h3>
              <p className="text-[14px] md:text-[16px] text-charcoal/70 font-normal leading-relaxed">
                What's getting in your way? Be honest—acknowledging what is tough is the first step toward getting past it.
              </p>
              <textarea
                value={biggestChallenge}
                onChange={(e) => setBiggestChallenge(e.target.value)}
                placeholder="E.g. Finding time to focus, getting distracted by my phone..."
                className="w-full h-24 bg-white/40 border border-charcoal/10 rounded-xl px-4 py-3 text-sm text-charcoal outline-none focus:border-amber focus:bg-white resize-none transition-all"
                required
              />
            </div>
          )}
 
          {slide === 3 && (
            <div className="space-y-4">
              <h3 className="text-[28px] md:text-[32px] font-serif font-light leading-tight text-charcoal">
                Who are you becoming? 💫
              </h3>
              <p className="text-[14px] md:text-[16px] text-charcoal/70 font-normal leading-relaxed">
                Describe the version of yourself you're growing into—your future self (e.g. a creative builder, a compassionate friend, someone who practices consistency).
              </p>
              <input
                type="text"
                value={desiredIdentity}
                onChange={(e) => setDesiredIdentity(e.target.value)}
                placeholder="E.g. A mindful creator, a resilient developer, an active learner"
                className="w-full bg-white/40 border border-charcoal/10 rounded-xl px-4 py-3 text-sm text-charcoal outline-none focus:border-amber focus:bg-white transition-all"
                required
              />
            </div>
          )}
 
          {slide === 4 && (
            <div className="space-y-4">
              <h3 className="text-[28px] md:text-[32px] font-serif font-light leading-tight text-charcoal">
                What are some goals you're working toward? 🌿
              </h3>
              <p className="text-[14px] md:text-[16px] text-charcoal/70 font-normal leading-relaxed">
                List a few goals you'd like to make progress on. Let's add at least one to get started.
              </p>
              
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newGoal}
                  onChange={(e) => setNewGoal(e.target.value)}
                  onKeyDown={handleAddGoal}
                  placeholder="E.g. Write daily entries, study for 30 minutes, stretch every morning"
                  className="w-full bg-white/40 border border-charcoal/10 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-amber focus:bg-white transition-all"
                />
                <button
                  type="button"
                  onClick={handleAddGoal}
                  className="bg-charcoal text-[#FAF9F6] text-xs px-4 rounded-xl hover:bg-charcoal/90 transition-colors uppercase font-bold tracking-wider"
                >
                  Add
                </button>
              </div>

              {/* Goal Badges */}
              <div className="flex flex-wrap gap-2 pt-2 min-h-[50px]">
                {goals.length === 0 ? (
                  <p className="text-xs text-charcoal/30 italic">No goals set yet...</p>
                ) : (
                  goals.map((goal, idx) => (
                    <span 
                      key={idx}
                      className="inline-flex items-center gap-1.5 bg-amber/15 text-charcoal border border-amber/20 px-3 py-1.5 rounded-full text-xs font-medium animate-fadeIn"
                    >
                      {goal}
                      <button
                        type="button"
                        onClick={() => handleRemoveGoal(idx)}
                        className="text-amber hover:text-charcoal font-bold select-none text-[13px] leading-none"
                      >
                        ×
                      </button>
                    </span>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Slide Controls */}
        <div className="flex justify-between items-center pt-6 border-t border-charcoal/5">
          {slide > 0 ? (
            <button
              type="button"
              onClick={prevSlide}
              className="text-xs font-bold tracking-wider text-charcoal/60 hover:text-charcoal uppercase transition-colors"
            >
              Previous
            </button>
          ) : (
            <div />
          )}

          {slide < 4 ? (
            <button
              type="button"
              onClick={nextSlide}
              className="bg-charcoal text-[#FAF9F6] text-xs font-bold tracking-[0.15em] px-6 py-3.5 rounded-xl shadow-md hover:bg-charcoal/90 transition-all uppercase"
            >
              Continue
            </button>
          ) : (
            <button
              type="button"
              disabled={loading}
              onClick={handleFinish}
              className="bg-[#D4AF37] hover:bg-[#FAF9F6] hover:text-[#D4AF37] border border-[#D4AF37] text-charcoal text-xs font-bold tracking-[0.2em] px-8 py-4 rounded-xl shadow-lg transition-all transform active:scale-95 duration-200 uppercase flex justify-center items-center gap-2"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-charcoal border-t-transparent"></div>
              ) : (
                <>
                  <span>Enter Journal</span>
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
