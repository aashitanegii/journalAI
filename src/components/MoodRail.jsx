import React from 'react'

const MOODS = ['Calm', 'Focused', 'Overwhelmed', 'Triumphant', 'Disconnected', 'Tired but disciplined']

export default function MoodRail({ selectedMood, onSelect }) {
  return (
    <div className="flex w-full items-center gap-2 overflow-x-auto py-2 no-scrollbar">
      {MOODS.map((mood) => {
        const isSelected = selectedMood === mood
        return (
          <button
            key={mood}
            type="button"
            onClick={() => onSelect(mood)}
            className={`whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-medium transition-all duration-300 ${
              isSelected
                ? 'bg-charcoal text-[#FAF9F6] shadow-sm scale-[1.03]'
                : 'bg-white/50 text-charcoal/60 border border-charcoal/10 hover:bg-white/80 hover:text-charcoal'
            }`}
          >
            {mood}
          </button>
        )
      })}
    </div>
  )
}
