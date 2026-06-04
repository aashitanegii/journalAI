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
                ? 'bg-[#3C3434] text-[#FAF9F6] border-none shadow-sm scale-[1.03]'
                : 'bg-[rgba(255,255,255,0.5)] text-[#7A6B60] border-[0.5px] border-[rgba(0,0,0,0.1)] hover:bg-white/80 hover:text-charcoal'
            }`}
          >
            {mood}
          </button>
        )
      })}
    </div>
  )
}
