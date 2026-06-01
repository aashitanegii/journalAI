import React from 'react'

export default function BentoCard({ children, type = 'glass', className = '', onClick }) {
  const styles = {
    glass: 'bg-white/80 backdrop-blur-xl border border-white/60 shadow-[0_8px_32px_rgba(54,46,46,0.04)] hover:-translate-y-1 hover:shadow-[0_12px_40px_rgba(54,46,46,0.08)] text-charcoal transition-all duration-400',
    oak: 'bg-[#362E2E]/95 border border-[#362E2E]/10 text-[#FAF7F0] shadow-xl hover:-translate-y-1 transition-all duration-400',
    amber: 'bg-[#FAF5EE]/80 backdrop-blur-xl border border-[#F2E7D7]/60 text-charcoal shadow-sm hover:-translate-y-1 transition-all duration-400',
    sage: 'bg-[#F1F6F0]/80 backdrop-blur-xl border border-[#E1EDE0]/60 text-charcoal shadow-sm hover:-translate-y-1 transition-all duration-400'
  }

  const cursorClass = onClick ? 'cursor-pointer hover:scale-[1.01] active:scale-[0.99] transition-all duration-300' : ''

  return (
    <div
      onClick={onClick}
      className={`rounded-3xl p-6 transition-all duration-300 ${styles[type]} ${cursorClass} ${className}`}
    >
      {children}
    </div>
  )
}
