import React, { useState, useEffect } from 'react'
import useWeeklyReport from '../hooks/useWeeklyReport'
import useEntry from '../hooks/useEntry'
import CharacterArc from './CharacterArc'
import VisualTrajectory from './VisualTrajectory'

export default function WeeklyReport() {
  const { report, loading, error, fetchReport } = useWeeklyReport()
  const { entries } = useEntry()

  // Toggle state: 'weekly' for Weekly Soul Report, 'timeline' for Character Arc, 'trajectory' for recharts
  const [activeTab, setActiveTab] = useState('weekly')

  // Mount effect to trigger report load immediately
  useEffect(() => {
    const start = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
    fetchReport(start)
  }, [])

  const handleGenerate = async () => {
    const start = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
    await fetchReport(start)
  }

  const dateRange = () => {
    const end = new Date()
    const start = new Date()
    start.setDate(end.getDate() - 7)
    return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
  }

  const isDarkTab = activeTab === 'weekly'

  const getBtnClass = (tabId) => {
    const active = activeTab === tabId
    if (active) {
      return isDarkTab
        ? 'bg-[#F7F4EA] text-[#24352C] shadow-sm font-semibold px-4 py-2 rounded-lg text-[10px] tracking-wider uppercase transition-all duration-300 select-none'
        : 'bg-charcoal text-[#FAF9F6] shadow-sm font-semibold px-4 py-2 rounded-lg text-[10px] tracking-wider uppercase transition-all duration-300 select-none'
    }
    return `px-4 py-2 rounded-lg text-[10px] tracking-wider uppercase transition-all duration-300 font-medium ${
      isDarkTab 
        ? 'text-[#F7F4EA]/60 hover:text-[#F7F4EA] hover:bg-[#324A3A]' 
        : 'text-charcoal/60 hover:text-charcoal hover:bg-charcoal/5'
    }`
  }

  return (
    <div className={`min-h-screen ${
      isDarkTab 
        ? 'bg-[#24352C] text-[#F7F4EA] border border-[#324A3A]/40 rounded-3xl m-2 md:m-4 p-6 md:p-10 shadow-[0_12px_40px_rgba(36,53,44,0.08)] relative overflow-hidden' 
        : 'bg-transparent text-charcoal p-4 md:p-6'
    } pb-24 pt-8 max-w-4xl mx-auto space-y-8 animate-fadeIn font-sans transition-all duration-500`}>
      
      {isDarkTab && <div className="washi-tape-right" />}

      {/* Header and Toggles */}
      <div className={`flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-6 ${
        isDarkTab ? 'border-[#F7F4EA]/10' : 'border-charcoal/10'
      }`}>
        <div className="space-y-1 text-left">
          <p className={`font-handwritten text-xl leading-none ${
            isDarkTab ? 'text-[#C5A059]' : 'text-amber'
          }`}>
            Weekly Reflections
          </p>
          <div className="flex items-center gap-2 pt-1">
            <h1 className={`text-[28px] md:text-[32px] font-serif font-light ${isDarkTab ? 'text-[#F7F4EA]' : 'text-[#362E2E]'}`}>Weekly Reflections</h1>
            <svg className="w-5 h-5 text-[#C5A059] animate-pulse shrink-0" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 3 C12 8.5 15.5 12 21 12 C15.5 12 12 15.5 12 21 C12 15.5 8.5 12 3 12 C8.5 12 12 8.5 12 3 Z" />
            </svg>
          </div>
        </div>

        {/* Sub-tab selection */}
        <div className={`flex p-1 rounded-xl border shrink-0 ${
          isDarkTab ? 'bg-[#362E2E]/5 border-[#362E2E]/10' : 'bg-charcoal/5 border-charcoal/10'
        }`}>
          <button
            type="button"
            onClick={() => setActiveTab('weekly')}
            className={getBtnClass('weekly')}
          >
            Weekly Report
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('timeline')}
            className={getBtnClass('timeline')}
          >
            Character Arc
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('trajectory')}
            className={getBtnClass('trajectory')}
          >
            Visual Trajectory
          </button>
        </div>
      </div>

      {/* ----------------- SUBTAB 1: Weekly Report ----------------- */}
      {activeTab === 'weekly' && (
        <div className="space-y-10 animate-fadeIn">
          <div className="space-y-2 text-left">
            <p className="text-[11px] md:text-[12px] font-bold tracking-[0.2em] text-[#C5A059] uppercase select-none">
              WEEKLY REFLECTIONS · {dateRange()}
            </p>
            <h2 className={`text-[28px] md:text-[32px] font-serif font-light leading-tight max-w-2xl text-left ${isDarkTab ? 'text-[#F7F4EA]' : 'text-[#362E2E]'}`}>
              You shifted something this week, even if you didn't notice.
            </h2>
          </div>

          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center text-center space-y-6 select-none">
              <div className="animate-spin h-10 w-10 border-4 border-[#C5A059] border-t-transparent rounded-full animate-bounce"></div>
              <p className={`text-sm font-serif italic ${isDarkTab ? 'text-[#F7F4EA]/60' : 'text-[#362E2E]/60'}`}>Drawing weekly reflections...</p>
            </div>
          ) : report ? (
            <div className="space-y-8 animate-fadeIn text-left">
              {/* Insight Sections - Color-Pressed Handmade Paper Sheets */}
              <div className="space-y-6">
                <div className="bg-[#324A3A] border border-[#324A3A]/40 border-l-4 border-l-[#A7D7B5] rounded-2xl p-5 shadow-xs transition-transform hover:scale-[1.005]">
                  <span className="text-[11px] md:text-[12px] font-bold tracking-[0.2em] text-[#A7D7B5] uppercase block select-none mb-1">🌿 Growth Pattern</span>
                  <p className="text-[14.5px] font-light leading-relaxed text-[#F7F4EA]/90">{report.patternDetected}</p>
                </div>

                <div className="bg-[#324A3A] border border-[#324A3A]/40 border-l-4 border-l-[#C4A882] rounded-2xl p-5 shadow-xs transition-transform hover:scale-[1.005]">
                  <span className="text-[11px] md:text-[12px] font-bold tracking-[0.2em] text-[#C4A882] uppercase block select-none mb-1">🍃 Hidden Root</span>
                  <p className="text-[14.5px] font-light leading-relaxed text-[#F7F4EA]/90">{report.shadowInsight}</p>
                </div>

                <div className="bg-[#324A3A] border border-[#324A3A]/40 border-l-4 border-l-[#80A1D4] rounded-2xl p-5 shadow-xs transition-transform hover:scale-[1.005]">
                  <span className="text-[11px] md:text-[12px] font-bold tracking-[0.2em] text-[#80A1D4] uppercase block select-none mb-1">🌾 Gentle Truth</span>
                  <p className="text-[14.5px] font-light leading-relaxed text-[#F7F4EA]/90">{report.manifestationAudit || report.reflectionAudit}</p>
                </div>

                <div className="bg-[#324A3A] border border-[#324A3A]/40 border-l-4 border-l-[#D4AF37] rounded-2xl p-5 shadow-xs transition-transform hover:scale-[1.005]">
                  <span className="text-[11px] md:text-[12px] font-bold tracking-[0.2em] text-[#D4AF37] uppercase block select-none mb-1.5">🌱 New Growth</span>
                  <p className="text-[15px] font-serif italic leading-relaxed text-[#F7F4EA] font-medium">"{report.identityShift}"</p>
                </div>
              </div>

              {/* Next Week Prompts */}
              <div className="space-y-4 pt-4 text-left">
                <span className="text-[11px] md:text-[12px] font-bold tracking-[0.2em] uppercase block text-[#C5A059] select-none">✨ Seeds For Next Week</span>
                <div className="grid grid-cols-1 gap-3">
                  {report.nextWeekPrompts?.map((prompt, i) => (
                    <div key={i} className="bg-[#324A3A] border border-[#324A3A]/40 rounded-xl p-4.5 text-xs font-light flex items-start gap-3.5 shadow-xs">
                      <span className="text-[#C5A059] font-serif font-bold text-sm select-none">0{i+1}</span>
                      <p className="leading-relaxed text-[#F7F4EA]/90">{prompt}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Gentle Affirmation */}
              <div className="border-t border-[#324A3A]/40 pt-10 text-center space-y-3.5 max-w-xl mx-auto">
                <span className="text-[11px] md:text-[12px] font-bold tracking-[0.25em] text-[#C5A059] uppercase block select-none">🌳 This Week's Truth</span>
                <p className="text-2xl font-serif italic text-[#C5A059] leading-relaxed">
                  "{report.weeklyAffirmation}"
                </p>
              </div>

              <div className="text-center pt-6">
                <button onClick={handleGenerate} className={`text-[10px] opacity-40 no-underline hover:underline hover:opacity-60 transition-all font-light select-none ${isDarkTab ? 'text-[#F7F4EA]' : 'text-[#362E2E]'}`}>
                  Re-compile weekly report
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white/80 border border-white/60 backdrop-blur-xl rounded-3xl p-8 text-center space-y-6 max-w-md mx-auto animate-fadeIn shadow-sm select-none">
              <p className="text-xl font-serif text-charcoal leading-tight">"Every garden begins with a single seed."</p>
              <p className="text-xs text-charcoal/50 leading-relaxed font-light">
                Awaiting daily narratives. Once logged, we compile your weekly emotional trajectory.
              </p>
              {entries.length > 0 ? (
                <button
                  onClick={handleGenerate}
                  className="w-full bg-[#362E2E] text-[#FFFBF5] text-xs font-serif font-bold tracking-[0.1em] py-4 rounded-xl hover:bg-[#362E2E]/90 transition-colors uppercase shadow-md select-none"
                >
                  Compile Weekly Reflection Now ({entries.length} logged)
                </button>
              ) : (
                <div className="text-[10px] text-[#C5A059] font-bold uppercase tracking-widest py-2 select-none">
                  Awaiting first journal entry
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ----------------- SUBTAB 2: Character Arc Timeline ----------------- */}
      {activeTab === 'timeline' && <CharacterArc />}

      {/* ----------------- SUBTAB 3: Visual Trajectory ----------------- */}
      {activeTab === 'trajectory' && <VisualTrajectory />}
      
    </div>
  )
}
