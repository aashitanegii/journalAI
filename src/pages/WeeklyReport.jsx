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
        ? 'bg-[#362E2E] text-[#FFFBF5] shadow-sm font-semibold px-4 py-2 rounded-lg text-[10px] tracking-wider uppercase transition-all duration-300 select-none'
        : 'bg-charcoal text-[#FAF9F6] shadow-sm font-semibold px-4 py-2 rounded-lg text-[10px] tracking-wider uppercase transition-all duration-300 select-none'
    }
    return `px-4 py-2 rounded-lg text-[10px] tracking-wider uppercase transition-all duration-300 font-medium ${
      isDarkTab 
        ? 'text-[#362E2E]/60 hover:text-[#362E2E] hover:bg-[#362E2E]/5' 
        : 'text-charcoal/60 hover:text-charcoal hover:bg-charcoal/5'
    }`
  }

  return (
    <div className={`min-h-screen ${
      isDarkTab 
        ? 'bg-[#FAF7F0] text-[#362E2E] border border-[#E6DFD3] rounded-3xl m-2 md:m-4 p-6 md:p-10 shadow-[0_12px_40px_rgba(54,46,46,0.05)] relative overflow-hidden' 
        : 'bg-transparent text-charcoal p-4 md:p-6'
    } pb-24 pt-8 max-w-4xl mx-auto space-y-8 animate-fadeIn font-sans transition-all duration-500`}>
      
      {isDarkTab && <div className="washi-tape-right" />}

      {/* Header and Toggles */}
      <div className={`flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-6 ${
        isDarkTab ? 'border-[#362E2E]/10' : 'border-charcoal/10'
      }`}>
        <div className="space-y-1 text-left">
          <p className={`font-handwritten text-xl leading-none ${
            isDarkTab ? 'text-[#C5A059]' : 'text-amber'
          }`}>
            Sovereign Reflections
          </p>
          <div className="flex items-center gap-2 pt-1">
            <h1 className="text-[28px] md:text-[32px] font-serif font-light text-[#362E2E]">Weekly Soul Report</h1>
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
              WEEKLY SOUL REPORT · {dateRange()}
            </p>
            <h2 className="text-[28px] md:text-[32px] font-serif font-light leading-tight max-w-2xl text-left text-[#362E2E]">
              You shifted something this week, even if you didn't notice.
            </h2>
          </div>

          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center text-center space-y-6 select-none">
              <div className="animate-spin h-10 w-10 border-4 border-[#C5A059] border-t-transparent rounded-full"></div>
              <p className="text-sm font-serif italic text-[#362E2E]/60">Compiling emotional trajectory...</p>
            </div>
          ) : report ? (
            <div className="space-y-8 animate-fadeIn text-left">
              {/* Insight Sections - Color-Pressed Handmade Paper Sheets */}
              <div className="space-y-6">
                <div className="bg-[#F1F6F0] border border-[#E1EDE0] border-l-4 border-l-[#7B9675] rounded-2xl p-5 shadow-xs transition-transform hover:scale-[1.005]">
                  <span className="text-[11px] md:text-[12px] font-bold tracking-[0.2em] text-[#7B9675] uppercase block select-none mb-1">Growth Pattern</span>
                  <p className="text-[14.5px] font-light leading-relaxed text-[#362E2E]/90">{report.patternDetected}</p>
                </div>

                <div className="bg-[#FAF5EE] border border-[#F2E7D7] border-l-4 border-l-[#B39174] rounded-2xl p-5 shadow-xs transition-transform hover:scale-[1.005]">
                  <span className="text-[11px] md:text-[12px] font-bold tracking-[0.2em] text-[#B39174] uppercase block select-none mb-1">Shadow Work</span>
                  <p className="text-[14.5px] font-light leading-relaxed text-[#362E2E]/90">{report.shadowInsight}</p>
                </div>

                <div className="bg-[#F4F2F7] border border-[#EAE6F0] border-l-4 border-l-[#C8C3DB] rounded-2xl p-5 shadow-xs transition-transform hover:scale-[1.005]">
                  <span className="text-[11px] md:text-[12px] font-bold tracking-[0.2em] text-[#C8C3DB] uppercase block select-none mb-1">Guidance From Today</span>
                  <p className="text-[14.5px] font-light leading-relaxed text-[#362E2E]/90">{report.manifestationAudit || report.reflectionAudit}</p>
                </div>

                <div className="bg-[#FFF9EE] border border-[#F6ECDB] border-l-4 border-l-[#D4B26F] rounded-2xl p-5 shadow-xs transition-transform hover:scale-[1.005]">
                  <span className="text-[11px] md:text-[12px] font-bold tracking-[0.2em] text-[#D4B26F] uppercase block select-none mb-1.5">Identity Shift</span>
                  <p className="text-[15px] font-serif italic leading-relaxed text-[#362E2E] font-medium">"{report.identityShift}"</p>
                </div>
              </div>

              {/* Next Week Prompts */}
              <div className="space-y-4 pt-4">
                <span className="text-[11px] md:text-[12px] font-bold tracking-[0.2em] uppercase block text-[#C5A059] select-none">PROMPTS FOR NEXT WEEK</span>
                <div className="grid grid-cols-1 gap-3">
                  {report.nextWeekPrompts?.map((prompt, i) => (
                    <div key={i} className="bg-white/70 border border-[#E6DFD3] rounded-xl p-4.5 text-xs font-light flex items-start gap-3.5 shadow-xs">
                      <span className="text-[#C5A059] font-serif font-bold text-sm select-none">0{i+1}</span>
                      <p className="leading-relaxed text-[#362E2E]/90">{prompt}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Gentle Affirmation */}
              <div className="border-t border-[#362E2E]/10 pt-10 text-center space-y-3.5 max-w-xl mx-auto">
                <span className="text-[11px] md:text-[12px] font-bold tracking-[0.25em] text-[#C5A059] uppercase block select-none">Gentle Affirmation</span>
                <p className="text-xl font-serif italic text-[#C5A059] leading-relaxed">
                  "{report.weeklyAffirmation}"
                </p>
              </div>

              <div className="text-center pt-6">
                <button onClick={handleGenerate} className="text-xs text-[#362E2E]/45 hover:text-[#362E2E]/80 transition-colors underline font-medium select-none">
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
                  Compile Weekly Soul Report Now ({entries.length} logged)
                </button>
              ) : (
                <div className="text-[10px] text-[#C5A059] font-bold uppercase tracking-widest py-2 select-none">
                  Awaiting first narrative entry log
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
