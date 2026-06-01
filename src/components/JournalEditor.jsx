export default function JournalEditor({ value, onChange, onSave }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-900">New journal entry</p>
          <p className="mt-1 text-sm text-slate-500">Write a quick note and save it.</p>
        </div>
      </div>

      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows="6"
        className="w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm text-slate-900 outline-none focus:border-brand"
        placeholder="Start typing..."
      />

      <div className="mt-4 flex justify-end">
        <button
          onClick={onSave}
          className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white"
        >
          Save entry
        </button>
      </div>
    </div>
  )
}
