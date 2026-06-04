import React, { useState } from 'react'
import useEntry from '../hooks/useEntry'
import BentoCard from '../components/BentoCard'

const MOODS = ['All', 'Calm', 'Focused', 'Overwhelmed', 'Triumphant', 'Disconnected', 'Tired but disciplined']

export default function JournalList({ onWriteFirstEntry }) {
  const { entries, loading } = useEntry()
  const [expandedEntryId, setExpandedEntryId] = useState(null)
  
  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedMood, setSelectedMood] = useState('All')

  const toggleExpand = (id) => {
    if (expandedEntryId === id) {
      setExpandedEntryId(null)
    } else {
      setExpandedEntryId(id)
    }
  }

  const getKeepsakePhotos = (photoStr) => {
    if (!photoStr) return []
    try {
      const parsed = JSON.parse(photoStr)
      if (Array.isArray(parsed)) return parsed
      if (typeof parsed === 'string') {
        return [{ image: parsed, caption: '', moodSticker: '' }]
      }
      return []
    } catch (e) {
      return [{ image: photoStr, caption: '', moodSticker: '' }]
    }
  }

  const getSerifDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric'
    })
  }

  const getPreviewText = (entry) => {
    const raw = entry.narrativeChamber?.rawLog || ''
    if (raw.length > 150) {
      return raw.slice(0, 150) + '...'
    }
    return raw
  }

  const getChapterNumber = (entryId) => {
    if (!entries) return 'Chapter 001'
    const sorted = [...entries].sort((a, b) => new Date(a.date) - new Date(b.date))
    const idx = sorted.findIndex(e => e._id === entryId)
    const num = idx + 1
    return `Chapter ${String(num).padStart(3, '0')}`
  }

  const getChapterTitle = (entry) => {
    if (entry.innerCompass?.intuitiveReflection) {
      return entry.innerCompass.intuitiveReflection
    }
    const raw = entry.narrativeChamber?.rawLog || ''
    const words = raw.trim().split(/\s+/).slice(0, 5).join(' ')
    return words ? `${words}...` : 'Untitled Chapter'
  }

  // Era labels mapping per month
  const getEraLabel = (monthName, year) => {
    const eras = {
      'January': 'Era of Intentional Coding',
      'February': 'Era of Extreme Focus',
      'March': 'Era of Navigating Ambiguity',
      'April': 'Era of Friction Resistance',
      'May': 'Era of Discipline under Stress',
      'June': 'Finding My Rhythm',
      'July': 'Era of Radiant Scaling',
      'August': 'Era of System Architecture',
      'September': 'Era of Leverage Actions',
      'October': 'Era of Strategic Resets',
      'November': 'Era of Abundance Scaling',
      'December': 'Era of Trajectory Review'
    }
    return eras[monthName] || `Era of Growth (${monthName} ${year})`
  }

  // Apply client-side text and mood filters on fetched entries
  const getFilteredEntries = () => {
    if (!entries) return []
    return entries.filter(e => {
      // 1. Text Search matching rawLog, chaosVenting, manifestation text
      const raw = e.narrativeChamber?.rawLog || ''
      const chaos = e.narrativeChamber?.chaosVenting || ''
      const manifest = e.innerCompass?.intuitiveReflection || '' // Manifestation is stored here
      const matchesSearch =
        raw.toLowerCase().includes(searchQuery.toLowerCase()) ||
        chaos.toLowerCase().includes(searchQuery.toLowerCase()) ||
        manifest.toLowerCase().includes(searchQuery.toLowerCase())

      // 2. Mood Filter Matching
      const matchesMood = selectedMood === 'All' || e.moodToken === selectedMood

      return matchesSearch && matchesMood
    })
  }

  // Group filtered entries by month & year
  const groupEntriesByEra = (filtered) => {
    const groups = {}
    filtered.forEach(entry => {
      const d = new Date(entry.date)
      const month = d.toLocaleString('en-US', { month: 'long' })
      const year = d.getFullYear()
      const key = `${month} ${year}`
      if (!groups[key]) {
        groups[key] = {
          eraName: getEraLabel(month, year),
          month,
          year,
          items: []
        }
      }
      groups[key].items.push(entry)
    })
    return Object.values(groups)
  }

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="animate-spin h-8 w-8 border-4 border-amber border-t-transparent rounded-full mx-auto"></div>
        <p className="text-sm font-serif italic text-charcoal/60">Opening Memory Archive...</p>
      </div>
    )
  }

  if (!entries || entries.length === 0) {
    return (
      <div className="min-h-screen bg-transparent text-charcoal px-6 pb-24 pt-16 md:px-8 max-w-md mx-auto flex flex-col justify-center items-center text-center space-y-6 animate-fadeIn">
        <div className="h-16 w-16 bg-white/45 backdrop-blur-md text-amber flex items-center justify-center rounded-3xl border border-white/60 shadow-[0_10px_30px_0_rgba(192,185,221,0.18)] select-none">
          <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
        </div>
        <div className="space-y-2.5">
          <h2 className="text-2xl font-serif text-charcoal leading-tight">Your story starts today.</h2>
          <p className="text-xs text-charcoal/50 leading-relaxed max-w-xs font-light">
            Every chapter starts with a single entry. Your future memories start here.
          </p>
        </div>
        <button
          onClick={onWriteFirstEntry}
          className="bg-charcoal text-[#FAF9F6] text-xs font-bold tracking-[0.1em] px-6 py-4 rounded-xl hover:bg-charcoal/90 uppercase shadow-md transition-all select-none"
        >
          Write your first entry
        </button>
      </div>
    )
  }

  const filteredEntries = getFilteredEntries()
  const eraGroups = groupEntriesByEra(filteredEntries)

  return (
    <div className="min-h-screen bg-transparent text-charcoal px-6 pb-24 pt-6 md:px-8 max-w-2xl mx-auto space-y-6 animate-fadeIn font-sans">
      
      {/* Header */}
      <div className="space-y-1">
        <p className="font-handwritten text-xl text-amber leading-none">Chapters</p>
        <div className="flex items-center gap-2">
          <h1 className="text-3xl font-serif font-light text-charcoal">Memory Archive</h1>
          <svg className="w-5 h-5 text-[#75C9C8] animate-pulse shrink-0" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 3 C12 8.5 15.5 12 21 12 C15.5 12 12 15.5 12 21 C12 15.5 8.5 12 3 12 C8.5 12 12 8.5 12 3 Z" />
          </svg>
        </div>
      </div>

      {/* 1. Scrapbook style Search input */}
      <div className="relative w-full">
        <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-charcoal/40">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </span>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search through entries and reflections..."
          className="w-full bg-white/40 border border-charcoal/10 rounded-full pl-11 pr-4 py-3 text-sm text-charcoal outline-none shadow-xs placeholder-charcoal/30 focus:border-amber focus:bg-white transition-all duration-300"
        />
      </div>

      {/* 2. Mood filter pills rail */}
      <div className="flex w-full items-center gap-2 overflow-x-auto py-1 no-scrollbar border-b border-charcoal/5 pb-4">
        {MOODS.map(mood => {
          const active = selectedMood === mood
          return (
            <button
              key={mood}
              type="button"
              onClick={() => setSelectedMood(mood)}
              className={`whitespace-nowrap text-xs font-medium px-4.5 py-2 rounded-full border transition-all duration-300 ${
                active
                  ? 'bg-charcoal text-[#FAF9F6] border-charcoal shadow-sm scale-[1.02]'
                  : 'bg-white/40 text-charcoal/60 border-charcoal/10 hover:bg-white'
              }`}
            >
              {mood}
            </button>
          )
        })}
      </div>

      {/* Eras Timeline */}
      {eraGroups.length === 0 ? (
        <div className="py-12 text-center text-xs text-charcoal/40 font-light italic">
          No matches found for search queries or selected mood filters.
        </div>
      ) : (
        <div className="space-y-10">
          {eraGroups.map((group, groupIdx) => (
            <div key={groupIdx} className="space-y-4">
              
              {/* Era Label Banner */}
              <div className="flex items-center gap-3 border-b border-charcoal/10 pb-2">
                <span className="text-[10px] bg-charcoal text-[#FAF9F6] px-3 py-1 rounded-md uppercase font-bold tracking-wider">
                  {group.eraName}
                </span>
                <span className="text-xs text-charcoal/40 font-light font-serif italic">
                  {group.month} {group.year}
                </span>
              </div>

              {/* Group Items */}
              <div className="space-y-4">
                {group.items.map((entry) => {
                  const isExpanded = expandedEntryId === entry._id
                  const hasShadowWork = entry.shadowScan?.reflection?.trim().length > 0

                  return (
                    <BentoCard
                      key={entry._id}
                      type="glass"
                      onClick={() => toggleExpand(entry._id)}
                      className="glass-scrapbook-card p-5 border border-charcoal/5 cursor-pointer relative text-left bg-white/75 backdrop-blur-md shadow-[inset_0_0_15px_rgba(255,255,255,0.5)]"
                    >
                      {/* Washi tape decorations */}
                      <div className="washi-tape-left" />

                      {/* Sticker seal emoji badge in top right */}
                      {entry.entrySeal && (
                        <span className="absolute top-4 right-4 text-xl h-8 w-8 flex items-center justify-center bg-white/60 border border-charcoal/5 shadow-xs rounded-full z-10 hover:scale-110 transition-transform">
                          {entry.entrySeal}
                        </span>
                      )}

                      {/* Content Layout */}
                      <div className="space-y-3">
                        <div className="space-y-0.5">
                          <span className="text-xs font-serif font-semibold text-charcoal/40 tracking-wider">
                            {getChapterNumber(entry._id)}
                          </span>
                          <h3 className="text-xl font-serif text-charcoal font-semibold leading-tight pr-8">
                            {getChapterTitle(entry)}
                          </h3>
                        </div>

                        {/* Era Pill & Date */}
                        <div className="flex flex-wrap items-center gap-2 text-[10px] text-charcoal/50">
                          <span className="bg-[#8AAB84]/15 text-[#8AAB84] border border-[#8AAB84]/20 px-2 py-0.5 rounded-full font-medium">
                            {entry.operatingMode || 'Active Season'}
                          </span>
                          <span className="font-light">
                            {getSerifDate(entry.date)}
                          </span>
                        </div>

                        {/* Collapsed Preview */}
                        {!isExpanded && (
                          <p className="text-xs text-charcoal/70 leading-relaxed font-light italic">
                            "{getPreviewText(entry)}"
                          </p>
                        )}

                        {/* Bottom Row indicators */}
                        <div className="flex justify-between items-center text-[10px] text-charcoal/40 border-t border-charcoal/5 pt-2.5">
                          <div className="flex items-center gap-1.5">
                            {entry.moodToken && (
                              <span className="bg-charcoal text-[#FAF9F6] px-2 py-0.5 rounded-full font-medium">
                                {entry.moodToken}
                              </span>
                            )}
                            {hasShadowWork && (
                              <span className="text-[11px] filter drop-shadow-xs" title="Shadow Work complete">🌿</span>
                            )}
                            {entry.innerCompass?.intuitiveReflection && (
                              <span className="text-[11px] filter drop-shadow-xs" title="Manifestation complete">✨</span>
                            )}
                          </div>
                          <div>
                            <span>{entry.identityProofVault?.length || 0} proofs</span>
                          </div>
                        </div>
                      </div>

                      {/* Expanded View */}
                      {isExpanded && (
                        <div className="mt-5 border-t border-charcoal/5 pt-4 space-y-4 animate-fadeIn text-sm">
                          {/* Polaroid Keepsakes Gallery */}
                          {getKeepsakePhotos(entry.keepsakePhoto).length > 0 && (
                            <div className="space-y-2.5">
                              <span className="text-[9px] font-bold tracking-widest text-charcoal/40 uppercase block text-left">Moments Worth Keeping</span>
                              <div className="flex gap-4 overflow-x-auto py-3 px-1 no-scrollbar select-none w-full">
                                {getKeepsakePhotos(entry.keepsakePhoto).map((k, kIdx) => {
                                  const rot = kIdx % 2 === 0 ? '-rotate-[1.5deg]' : 'rotate-[1.5deg]'
                                  return (
                                    <div
                                      key={kIdx}
                                      className={`relative bg-white border border-charcoal/10 shadow-sm p-2 pb-4 rounded-xs w-36 shrink-0 transition-transform duration-300 hover:scale-102 ${rot}`}
                                    >
                                      <div className="bg-charcoal/5 w-full h-24 rounded-xs overflow-hidden flex items-center justify-center border border-charcoal/5 relative">
                                        <img src={k.image} alt="keepsake memory" className="w-full h-full object-cover" />
                                        {k.moodSticker && (
                                          <span className="absolute top-1 right-1 text-[10px] h-4.5 w-4.5 flex items-center justify-center bg-white/90 border border-charcoal/5 shadow-xs rounded-full z-10">
                                            {k.moodSticker}
                                          </span>
                                        )}
                                      </div>
                                      {k.caption && (
                                        <p className="text-[9px] font-serif italic text-charcoal/70 text-center mt-2 leading-tight px-1 truncate" title={k.caption}>
                                          "{k.caption}"
                                        </p>
                                      )}
                                    </div>
                                  )
                                })}
                              </div>
                            </div>
                          )}

                          {/* Today's Chapter */}
                          <div className="space-y-1">
                            <span className="text-[9px] font-bold tracking-widest text-charcoal/40 uppercase block">Today's Chapter</span>
                            <p className="text-xs text-charcoal/80 leading-relaxed font-light whitespace-pre-line">
                              {entry.narrativeChamber?.rawLog}
                            </p>
                          </div>

                          {/* Shadow Work if included */}
                          {entry.narrativeChamber?.chaosVenting && (
                            <div className="space-y-1 bg-red-50/20 border border-red-200/10 rounded-lg p-3">
                              <span className="text-[9px] font-bold tracking-widest text-red-500 uppercase block">Shadow Work</span>
                              <p className="text-xs text-charcoal/80 font-serif italic leading-relaxed">
                                {entry.narrativeChamber.chaosVenting}
                              </p>
                            </div>
                          )}

                          {/* Guidance From Today */}
                          {entry.narrativeChamber?.elegantRewrite && (
                            <div className="space-y-1 bg-amber-50/25 border border-amber/15 rounded-lg p-3.5">
                              <span className="text-[9px] font-bold tracking-widest text-amber uppercase block">Guidance From Today</span>
                              <p className="text-xs font-serif italic text-charcoal/90 leading-relaxed">
                                "{entry.narrativeChamber.elegantRewrite}"
                              </p>
                            </div>
                          )}

                          {/* Shadow Scan */}
                          {entry.shadowScan?.reflection && (
                            <div className="space-y-1 bg-[#1E1E1B]/5 border border-[#1E1E1B]/15 rounded-lg p-3">
                              <span className="text-[9px] font-bold tracking-widest text-[#FAF9F6]/40 uppercase block">
                                Shadow Work: {entry.shadowScan.dominantEmotion?.toUpperCase()}
                              </span>
                              <p className="text-xs font-serif text-charcoal/80 italic leading-relaxed">
                                {entry.shadowScan.reflection}
                              </p>
                            </div>
                          )}

                          {/* Identity Garden */}
                          {entry.identityProofVault && entry.identityProofVault.length > 0 && (
                            <div className="space-y-1.5">
                              <span className="text-[9px] font-bold tracking-widest text-[#D4AF37] uppercase block">Proof I'm Growing</span>
                          <div className="space-y-1">
                            {entry.identityProofVault.map((proof, i) => (
                              <div key={i} className="text-xs text-charcoal/80 flex items-center gap-1.5">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#D4AF37]"></span>
                                <span>{proof}</span>
                              </div>
                            ))}
                          </div>
                            </div>
                          )}

                          {/* Daily Rhythms */}
                          {entry.strategicReset && (entry.strategicReset.sleepRefinement || entry.strategicReset.focusRefinement) && (
                            <div className="space-y-1.5">
                              <span className="text-[9px] font-bold tracking-widest text-[#8AAB84] uppercase block">Today's Progress</span>
                              <div className="grid grid-cols-2 gap-2 text-[10px] text-charcoal/70">
                                {entry.strategicReset.sleepRefinement && (
                                  <div>
                                    <span className="font-semibold text-charcoal/50">Sleep: </span>
                                    {entry.strategicReset.sleepRefinement}
                                  </div>
                                )}
                                {entry.strategicReset.focusRefinement && (
                                  <div>
                                    <span className="font-semibold text-charcoal/50">Focus: </span>
                                    {entry.strategicReset.focusRefinement}
                                  </div>
                                )}
                              </div>
                            </div>
                          )}

                          {/* Gentle Affirmation */}
                          {entry.innerCompass?.symbolicMeaning && (
                            <div className="bg-amber-100/30 border border-amber/15 rounded-xl p-3 text-center">
                              <p className="text-xs font-serif italic text-charcoal leading-relaxed">
                                "{entry.innerCompass.symbolicMeaning}"
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </BentoCard>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
