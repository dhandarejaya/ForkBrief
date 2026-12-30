import { useEffect, useState } from 'react'
import { Copy, Check } from 'lucide-react'

function EditableBrief({ initialBrief }) {
  const [brief, setBrief] = useState(initialBrief || '')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    setBrief(initialBrief || '')
  }, [initialBrief])

  async function copyBrief() {
    try {
      await navigator.clipboard.writeText(brief)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      alert('Unable to copy. Please copy the text manually.')
    }
  }

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-cyan-400">
          Editable Project Brief
        </h2>

        <button
          onClick={copyBrief}
          className="flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2 font-semibold text-slate-950 hover:bg-cyan-400"
        >
          {copied ? <Check size={17} /> : <Copy size={17} />}
          {copied ? 'Copied!' : 'Copy Brief'}
        </button>
      </div>

      <textarea
        value={brief}
        onChange={(e) => setBrief(e.target.value)}
        className="mt-5 min-h-64 w-full rounded-xl border border-slate-700 bg-slate-950 p-4 leading-7 text-slate-200 outline-none focus:border-cyan-400"
      />
    </section>
  )
}

export default EditableBrief
