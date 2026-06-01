import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'

export default function CharacterArc() {
  const { authFetch } = useAuth()
  const [groupedWeeks, setGroupedWeeks] = useState([])
  const [loading, setLoading] = useState(true)
  const [eraNames, setEraNames] = useState({}) // maps week start ISO string to custom era name

  // Calculate start of week (Monday) and end of week (Sunday)
  const getWeekRange = (dateStr) => {
    const d = new Date(dateStr)
    const day = d.getDay()
    const diff = d.getDate() - day + (day === 0 ? -6 : 1)
    const monday = new Date(d.setDate(diff))
    monday.setHours(0, 0, 0, 0)
    const sunday = new Date(monday)
    sunday.setDate(monday.getDate() + 6)
    sunday.setHours(23, 59, 59, 999)
    return {
      monday,
      sunday,
      label: `${monday.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${sunday.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
    }
  }

  // Fallback era names based on index or mood patterns
  const getClientFallbackEra = (items, index) => {
    const moods = items.map(i => i.moodToken).filter(Boolean)
    if (moods.includes('Triumphant')) return 'Era of System Synthesis'
    if (moods.includes('Focused')) return 'Era of Extreme Focus'
    if (moods.includes('Calm')) return 'Era of Intentional Composure'
    if (moods.includes('Tired but disciplined')) return 'Era of Mechanical Persistence'
    if (moods.includes('Overwhelmed')) return 'Era of Resilience Under Stress'
    
    const defaults = ['Discipline Rising', 'Builder Era', 'Finding Your Ground']
    return defaults[index % defaults.length]
  }

  useEffect(() => {
    const loadTimelineData = async () => {
      setLoading(true)
      try {
        const res = await authFetch('/api/havendew/entries')
        if (res.ok) {
          const entries = await res.json()
          
          if (entries && entries.length > 0) {
            // Group by week
            const weeksMap = {}
            entries.forEach(entry => {
              const { monday, label } = getWeekRange(entry.date)
              const key = monday.toISOString()
              if (!weeksMap[key]) {
                weeksMap[key] = {
                  key,
                  label,
                  items: []
                }
              }
              weeksMap[key].items.push(entry)
            })

            const sortedWeeks = Object.values(weeksMap).sort((a, b) => new Date(b.key) - new Date(a.key))
            setGroupedWeeks(sortedWeeks)

            // Fetch era name for each week concurrently
            const names = {}
            await Promise.all(sortedWeeks.map(async (week, idx) => {
              try {
                const eraRes = await authFetch('/api/havendew/era-name', {
                  method: 'POST',
                  body: JSON.stringify({ entries: week.items })
                })
                if (eraRes.ok) {
                  const data = await eraRes.json()
                  names[week.key] = data.eraName
                } else {
                  names[week.key] = getClientFallbackEra(week.items, idx)
                }
              } catch {
                names[week.key] = getClientFallbackEra(week.items, idx)
              }
            }))
            setEraNames(names)
          } else {
            setGroupedWeeks([])
          }
        }
      } catch (err) {
        console.error('Failed to load timeline data:', err)
      } finally {
        setLoading(false)
      }
    }
    loadTimelineData()
  }, [])

  // Placeholders when no entries exist yet
  const placeholders = [
    { label: 'Era of Finding Your Ground', dates: 'MAY 11 - MAY 17, 2026', proofs: ['Established daily registry', 'Noted initial shadow loops'], mood: 'Calm' },
    { label: 'Era of Builder Expansion', dates: 'MAY 18 - MAY 24, 2026', proofs: ['Designed database fallbacks', 'Logged 6 hours straight code'], mood: 'Focused' },
    { label: 'Era of Discipline Rising', dates: 'MAY 25 - MAY 31, 2026', proofs: ['Resolved WebSocket bloc', 'Met client feedback composed'], mood: 'Triumphant' }
  ]

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center space-y-4 text-center">
        <div className="animate-spin h-8 w-8 border-4 border-amber border-t-transparent rounded-full"></div>
        <p className="text-sm font-serif italic text-charcoal/50">Compiling Character Arc timeline...</p>
      </div>
    )
  }

  return (
    <div className="space-y-10 animate-fadeIn text-left max-w-xl mx-auto pt-4">
      <div className="space-y-2 text-left">
        <span className="font-handwritten text-xl text-amber leading-none block">Trajectory Architecture</span>
        <div className="flex items-center gap-2 pt-1">
          <h2 className="text-3xl font-serif text-charcoal font-light">Character Arc Timeline</h2>
          <svg className="w-5 h-5 text-[#75C9C8] animate-pulse shrink-0" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 3 C12 8.5 15.5 12 21 12 C15.5 12 12 15.5 12 21 C12 15.5 8.5 12 3 12 C8.5 12 12 8.5 12 3 Z" />
          </svg>
        </div>
        <p className="text-xs text-charcoal/60 font-light leading-relaxed">
          A chronologically grouped timeline of your cognitive progressions, tracking how your micro-victories build into cohesive development Eras.
        </p>
      </div>

      {groupedWeeks.length === 0 ? (
        <div className="space-y-10">
          {/* Muted placeholders */}
          <div className="space-y-8 relative pl-6 border-l border-amber/15 pt-2 opacity-50 select-none">
            {placeholders.map((p, idx) => (
              <div key={idx} className="relative space-y-2">
                {/* Timeline Amber Dot */}
                <div className="absolute -left-[30px] top-1.5 h-3.5 w-3.5 rounded-full bg-amber border-4 border-[#F7F4EA] shadow-xs"></div>
                
                <div className="space-y-0.5">
                  <h4 className="text-base font-serif font-medium text-charcoal leading-tight">{p.label}</h4>
                  <span className="text-[9px] font-bold tracking-wider text-charcoal/40 uppercase block">{p.dates}</span>
                </div>

                {/* Proofs & Moods */}
                <div className="flex flex-wrap items-center gap-2 pt-1.5">
                  <span className="text-[9px] bg-charcoal text-[#FAF9F6] px-2.5 py-0.5 rounded-full font-medium">
                    {p.mood}
                  </span>
                  {p.proofs.map((proof, pIdx) => (
                    <span key={pIdx} className="text-[9px] bg-amber/10 text-charcoal/70 border border-amber/20 px-2 py-0.5 rounded-md font-light">
                      {proof}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="text-center space-y-2 pt-6 select-none animate-fadeIn">
            <p className="font-handwritten text-2xl text-amber font-semibold block leading-tight">"Your garden begins with a single seed."</p>
            <p className="text-xs text-charcoal/50 leading-relaxed max-w-xs mx-auto font-light">
              Keep logging to build your era timeline. Initialize daily intention and chapter logs inside Today's Citadel to chart your dynamic character arc.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-8 relative pl-6 border-l-2 border-amber/20 pt-2">
          {groupedWeeks.map((week, idx) => {
            const eraName = eraNames[week.key] || getClientFallbackEra(week.items, idx)
            
            // Collate proof tags (max 3)
            const weekProofs = []
            let dominantMood = 'Calm'
            const moodCounts = {}
            
            week.items.forEach(item => {
              if (item.identityProofVault && item.identityProofVault.length > 0) {
                item.identityProofVault.forEach(p => {
                  if (weekProofs.length < 3 && !weekProofs.includes(p)) {
                    weekProofs.push(p)
                  }
                })
              }
              
              if (item.moodToken) {
                moodCounts[item.moodToken] = (moodCounts[item.moodToken] || 0) + 1
              }
            })

            // Find dominant mood
            let maxCount = 0
            Object.keys(moodCounts).forEach(m => {
              if (moodCounts[m] > maxCount) {
                maxCount = moodCounts[m]
                dominantMood = m
              }
            })

            return (
              <div key={week.key} className="relative space-y-2 group transition-all duration-300">
                {/* Timeline Pulsing Amber Dot */}
                <div className="absolute -left-[32.5px] top-1.5 h-4.5 w-4.5 rounded-full bg-amber border-4 border-[#F7F4EA] shadow-xs group-hover:scale-110 transition-transform"></div>
                
                <div className="space-y-0.5 text-left">
                  <h4 className="text-base font-serif font-semibold text-charcoal leading-tight group-hover:text-amber transition-colors">
                    {eraName}
                  </h4>
                  <span className="text-[9px] font-bold tracking-wider text-charcoal/40 uppercase block">
                    {week.label}
                  </span>
                </div>

                {/* Content details */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[9px] bg-charcoal text-[#FAF9F6] px-2.5 py-0.5 rounded-full font-medium">
                    {dominantMood}
                  </span>
                  {weekProofs.length > 0 ? (
                    weekProofs.map((proof, pIdx) => (
                      <span key={pIdx} className="text-[9px] bg-amber/10 text-charcoal/70 border border-amber/15 px-2 py-0.5 rounded-md font-light truncate max-w-[150px]" title={proof}>
                        {proof}
                      </span>
                    ))
                  ) : (
                    <span className="text-[9px] text-charcoal/30 italic">No proofs logged this week</span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
