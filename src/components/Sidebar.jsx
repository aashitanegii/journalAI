const items = ['Home', 'Journal Entries', 'Settings']

export default function Sidebar({ className = '' }) {
  return (
    <aside className={className}>
      <div className="space-y-5 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
        <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Navigation</p>
        <nav className="space-y-2">
          {items.map((item) => (
            <div
              key={item}
              className="rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              {item}
            </div>
          ))}
        </nav>
      </div>
    </aside>
  )
}
