import React from 'react'

const STICKERS = [
  { emoji: '🌙', name: 'Shadow', tint: 'bg-[#2c2420]/10 border-[#2c2420]/20' },
  { emoji: '✨', name: 'Manifestation', tint: 'bg-[#FAF9F6] border-[#C4A882]/30' },
  { emoji: '🌸', name: 'Micro-win', tint: 'bg-[#dce8da]/60 border-[#82aa78]/25' },
  { emoji: '⚡', name: 'Proof', tint: 'bg-[#FAF9F6] border-[#D4AF37]/35' },
  { emoji: '☀️', name: 'Good day', tint: 'bg-[#FAF9F6] border-charcoal/10' }
]

export default function StickerPicker({ selectedSticker, onSelect }) {
  return (
    <div className="space-y-2.5">
      <p className="text-[10px] font-bold tracking-[0.15em] text-charcoal/50 uppercase">
        Choose Keepsake Sticker Seal
      </p>
      <div className="flex flex-wrap gap-3 items-center">
        {STICKERS.map((s) => {
          const isSelected = selectedSticker === s.emoji
          return (
            <button
              key={s.emoji}
              type="button"
              onClick={() => onSelect(s.emoji)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-full border text-xs font-medium cursor-pointer transition-all duration-300 transform active:scale-95 ${
                s.tint
              } ${
                isSelected
                  ? 'scale-[1.04] bg-white text-charcoal shadow-sm'
                  : 'text-charcoal/60 hover:text-charcoal hover:bg-white/60'
              }`}
              style={{
                boxShadow: isSelected ? '0 0 0 2px #C4A882, 0 4px 10px rgba(196,168,130,0.2)' : 'none'
              }}
            >
              <span className="text-base">{s.emoji}</span>
              <span>{s.name}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
