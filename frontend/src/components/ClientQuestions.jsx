import { useEffect, useState } from 'react'
import {
  Copy, Check, Plus, Trash2, Pencil,
} from 'lucide-react'

function ClientQuestions({ questions = [], onAnswersChange }) {
  const [items, setItems] = useState(() =>
    questions.map((question, index) => ({
      id: index + 1,
      question,
      answer: '',
    }))
  )

  const [newQuestion, setNewQuestion] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editText, setEditText] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    onAnswersChange?.(items)
  }, [items, onAnswersChange])

  function addQuestion() {
    if (!newQuestion.trim()) return

    setItems((previous) => [
      ...previous,
      {
        id: Date.now(),
        question: newQuestion.trim(),
        answer: '',
      },
    ])

    setNewQuestion('')
  }

  function updateAnswer(id, answer) {
    setItems((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, answer } : item
      )
    )
  }

  function deleteQuestion(id) {
    setItems((previous) =>
      previous.filter((item) => item.id !== id)
    )
  }

  function saveEdit(id) {
    if (!editText.trim()) return

    setItems((previous) =>
      previous.map((item) =>
        item.id === id
          ? { ...item, question: editText.trim() }
          : item
      )
    )

    setEditingId(null)
    setEditText('')
  }

  async function copyQuestions() {
    const content = items
      .map((item, index) =>
        `${index + 1}. ${item.question}\nAnswer: ${item.answer || 'Not answered yet'}`
      )
      .join('\n\n')

    try {
      await navigator.clipboard.writeText(content)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      alert('Unable to copy. Please copy manually.')
    }
  }

  const answeredCount = items.filter(
    (item) => item.answer.trim()
  ).length

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-cyan-400">
            Client Clarification Questions
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Answer these questions to clarify the project.
          </p>
        </div>

        <button
          onClick={copyQuestions}
          className="flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2 font-semibold text-slate-950"
        >
          {copied ? <Check size={17} /> : <Copy size={17} />}
          {copied ? 'Copied!' : 'Copy All'}
        </button>
      </div>

      <p className="mt-5 rounded-lg bg-slate-950 p-3 text-sm text-slate-300">
        Answered: {answeredCount} / {items.length}
      </p>

      <div className="mt-5 space-y-4">
        {items.map((item, index) => (
          <div
            key={item.id}
            className="rounded-xl border border-slate-700 bg-slate-950 p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <p className="mb-2 text-xs font-semibold uppercase text-cyan-400">
                  Question {index + 1}
                </p>

                {editingId === item.id ? (
                  <div className="space-y-3">
                    <input
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 p-3 text-white"
                    />

                    <button
                      onClick={() => saveEdit(item.id)}
                      className="rounded-lg bg-cyan-500 px-3 py-2 text-sm font-semibold text-slate-950"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <p className="font-medium text-slate-200">
                    {item.question}
                  </p>
                )}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setEditingId(item.id)
                    setEditText(item.question)
                  }}
                  className="text-slate-400 hover:text-cyan-400"
                  title="Edit question"
                >
                  <Pencil size={17} />
                </button>

                <button
                  onClick={() => deleteQuestion(item.id)}
                  className="text-slate-400 hover:text-red-400"
                  title="Delete question"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </div>

            <label className="mt-4 block text-sm text-slate-400">
              Client's Answer
            </label>

            <textarea
              value={item.answer}
              onChange={(e) => updateAnswer(item.id, e.target.value)}
              placeholder="Enter the client's answer..."
              rows={2}
              className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-900 p-3 text-sm text-slate-200 outline-none focus:border-cyan-400"
            />
          </div>
        ))}
      </div>

      <div className="mt-6 border-t border-slate-800 pt-5">
        <h3 className="mb-3 font-semibold text-white">
          Add Your Own Question
        </h3>

        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            value={newQuestion}
            onChange={(e) => setNewQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') addQuestion()
            }}
            placeholder="Write a clarification question..."
            className="flex-1 rounded-lg border border-slate-700 bg-slate-950 p-3 text-white"
          />

          <button
            onClick={addQuestion}
            className="flex items-center justify-center gap-2 rounded-lg bg-cyan-500 px-4 py-3 font-semibold text-slate-950"
          >
            <Plus size={18} />
            Add Question
          </button>
        </div>
      </div>
    </section>
  )
}

export default ClientQuestions
