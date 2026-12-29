
import { useState } from 'react'

function DeliverablesChecklist({ items = [] }) {
  const [checkedItems, setCheckedItems] = useState([])

  function toggleItem(index) {
    setCheckedItems((previous) =>
      previous.includes(index)
        ? previous.filter((item) => item !== index)
        : [...previous, index]
    )
  }

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
      <h2 className="text-xl font-semibold text-cyan-400">
        Deliverables Checklist
      </h2>

      <p className="mt-2 text-sm text-slate-400">
        Track the items required for this project.
      </p>

      <div className="mt-6 space-y-4">
        {items.map((item, index) => (
          <label
            key={index}
            className="flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-950 p-4"
          >
            <input
              type="checkbox"
              checked={checkedItems.includes(index)}
              onChange={() => toggleItem(index)}
              className="h-4 w-4 shrink-0 accent-cyan-400"
            />

            <span className={checkedItems.includes(index)
              ? 'text-slate-500 line-through'
              : 'text-slate-200'
            }>
              {item}
            </span>
          </label>
        ))}
      </div>

      <p className="mt-5 text-sm text-cyan-400">
        Completed: {checkedItems.length}/{items.length}
      </p>
    </section>
  )
}

export default DeliverablesChecklist
