import React, { useState } from 'react'

export default function ModuleBlock({
  title,
  icon,
  iconBg = 'bg-white/80',
  iconColor = 'text-charcoal',
  borderColor = 'border-charcoal/10',
  leftBorderColor = '',
  initialOpen = true,
  children
}) {
  const [isOpen, setIsOpen] = useState(initialOpen)

  return (
    <div
      className={`overflow-hidden rounded-2xl bg-white/70 border border-white/90 shadow-sm transition-all duration-300 ${
        leftBorderColor ? `border-l-4 ${leftBorderColor}` : ''
      }`}
    >
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between px-6 py-4 text-left focus:outline-none hover:bg-white/30 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconBg} ${iconColor} shadow-xs`}>
            {icon}
          </div>
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-charcoal/50 uppercase">{title}</p>
          </div>
        </div>
        <svg
          className={`h-5 w-5 text-charcoal/40 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="px-6 pb-6 border-t border-charcoal/5 pt-4 bg-white/10 animate-fadeIn">
          {children}
        </div>
      )}
    </div>
  )
}
