
import { useEffect, useState } from 'react'
import { Copy, Check, FileDown } from 'lucide-react'
import { jsPDF } from 'jspdf'

function EditableBrief({ initialBrief }) {
  const [brief, setBrief] = useState(initialBrief || '')
  const [copied, setCopied] = useState(false)
  const [downloaded, setDownloaded] = useState(false)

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

  function downloadPDF() {
    if (!brief.trim()) {
      alert('Project brief is empty.')
      return
    }

    const doc = new jsPDF()
    const pageWidth = doc.internal.pageSize.getWidth()
    const pageHeight = doc.internal.pageSize.getHeight()

    const margin = 15
    const maxWidth = pageWidth - margin * 2
    const lineHeight = 7
    let y = 20

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(18)
    doc.text('ForkBrief - Project Brief', margin, y)

    y += 12

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(11)

    const lines = doc.splitTextToSize(brief, maxWidth)

    lines.forEach((line) => {
      if (y > pageHeight - margin) {
        doc.addPage()
        y = 20
      }

      doc.text(line, margin, y)
      y += lineHeight
    })

    doc.save('ForkBrief-Project-Brief.pdf')

    setDownloaded(true)
    setTimeout(() => setDownloaded(false), 2000)
  }

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-cyan-400">
          Editable Project Brief
        </h2>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={copyBrief}
            className="flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2 font-semibold text-slate-950 hover:bg-cyan-400"
          >
            {copied ? <Check size={17} /> : <Copy size={17} />}
            {copied ? 'Copied!' : 'Copy Brief'}
          </button>

          <button
            onClick={downloadPDF}
            disabled={!brief.trim()}
            className="flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 font-semibold text-slate-950 hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FileDown size={17} />
            {downloaded ? 'Downloaded!' : 'Download PDF'}
          </button>
        </div>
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