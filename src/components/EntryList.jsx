import Card from './Card.jsx'

export default function EntryList({ entries }) {
  if (!entries.length) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-5 text-sm text-slate-600 shadow-sm">
        No previous entries yet.
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="text-sm font-semibold text-slate-900">Recent entries</div>

      {entries.map((entry) => (
        <Card key={entry.id}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-semibold text-slate-900">
                {entry.content.split('\n')[0].slice(0, 40) || 'Untitled entry'}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {new Date(entry.createdAt).toLocaleString()}
              </p>
            </div>
          </div>
          <p className="mt-3 text-sm leading-6 text-slate-700">{entry.content}</p>
        </Card>
      ))}
    </div>
  )
}
