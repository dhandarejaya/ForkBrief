
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, FileText, Sparkles } from 'lucide-react'

import LoadingSpinner from '../components/LoadingSpinner.jsx'
import DeliverablesChecklist from '../components/DeliverablesChecklist.jsx'
import EditableBrief from '../components/EditableBrief.jsx'
import ClientQuestions from '../components/ClientQuestions.jsx'

import useAnalysis from '../hooks/useAnalysis'
import { submitClarificationAnswers } from '../services/analysisService'

function getText(item, key) {
  if (typeof item === 'string') return item
  return item?.[key] || ''
}

function createBrief(request, data) {
  const confirmed = Array.isArray(data.confirmedRequirements)
    ? data.confirmedRequirements : []

  const missing = Array.isArray(data.missingInformation)
    ? data.missingInformation : []

  const assumptions = Array.isArray(data.assumptions)
    ? data.assumptions : []

  const questions = Array.isArray(data.clarificationQuestions)
    ? data.clarificationQuestions : []

  return `PROJECT BRIEF

ORIGINAL PROJECT REQUEST
${request}

PROJECT SUMMARY
${data.projectSummary || 'Not available'}

CONFIRMED REQUIREMENTS
${confirmed.length
    ? confirmed.map((item, index) =>
        `${index + 1}. ${getText(item, 'requirement')}
Reason: ${getText(item, 'reason') || 'Not specified'}`
      ).join('\n\n')
    : 'No confirmed requirements returned.'}

MISSING INFORMATION
${missing.length
    ? missing.map((item, index) =>
        `${index + 1}. ${getText(item, 'item')}
Importance: ${getText(item, 'importance') || 'Not specified'}
Reason: ${getText(item, 'reason')}`
      ).join('\n\n')
    : 'No missing information returned.'}

ASSUMPTIONS
${assumptions.length
    ? assumptions.map((item, index) =>
        `${index + 1}. ${getText(item, 'assumption')}
Needs confirmation: ${item.needsConfirmation ? 'Yes' : 'No'}`
      ).join('\n\n')
    : 'No assumptions returned.'}

CLARIFICATION QUESTIONS
${questions.length
    ? questions.map((item, index) =>
        `${index + 1}. ${getText(item, 'question')}
Reason: ${getText(item, 'reason')}`
      ).join('\n\n')
    : 'No clarification questions returned.'}
`
}

function Analysis() {
  const location = useLocation()
  const navigate = useNavigate()

  const initialRequest = location.state?.request || ''

  const [request, setRequest] = useState(initialRequest)
  const [requestInput, setRequestInput] = useState(initialRequest)

  const {
    analysis,
    setAnalysis,
    projectId,
    guestAccessToken,
    loading,
    error,
  } = useAnalysis(request)

  const [clientAnswers, setClientAnswers] = useState([])
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [finalBrief, setFinalBrief] = useState('')
  const [briefVersion, setBriefVersion] = useState(0)
  const [questionsVersion, setQuestionsVersion] = useState(0)

  function handleStartAnalysis(e) {
    e.preventDefault()

    const description = requestInput.trim()

    if (!description) return

    setSubmitError('')
    setFinalBrief('')
    setRequest(description)
  }

  async function handleSubmitAnswers() {
    const answers = clientAnswers
      .filter(item => item.answer && item.answer.trim())
      .map(item => ({
        question: item.question,
        answer: item.answer.trim(),
      }))

    if (!answers.length) {
      alert('Please enter at least one client answer.')
      return
    }

    try {
      setSubmitting(true)
      setSubmitError('')

      // Pass guest token along with project ID and answers
      const result = await submitClarificationAnswers(
        projectId,
        answers,
        guestAccessToken
      )

      setAnalysis(result.analysis)

      const updatedBrief = result.finalBrief
        ? typeof result.finalBrief === 'string'
          ? result.finalBrief
          : createBrief(request, result.analysis)
        : createBrief(request, result.analysis)

      setFinalBrief(updatedBrief)
      setBriefVersion(previous => previous + 1)
      setQuestionsVersion(previous => previous + 1)
      setClientAnswers([])

      alert(
        result.status === 'completed'
          ? 'Final project brief completed!'
          : 'Answers submitted and AI analysis updated!'
      )
    } catch (err) {
      setSubmitError(err.message || 'Could not submit answers.')
    } finally {
      setSubmitting(false)
    }
  }

  if (!request) {
    return (
      <main className="min-h-screen bg-slate-950 text-white px-5 py-10">
        <div className="max-w-3xl mx-auto">

          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 mb-10"
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </button>

          <div className="mb-8">
            <Sparkles className="text-cyan-400 mb-4" size={34} />

            <h1 className="text-3xl font-bold mb-3">
              Start New Project Analysis
            </h1>

            <p className="text-slate-400">
              Describe your project idea and let Gemini AI identify
              requirements, missing information and client questions.
            </p>
          </div>

          <form
            onSubmit={handleStartAnalysis}
            className="rounded-2xl border border-slate-800 bg-slate-900 p-6"
          >
            <label className="block font-semibold mb-3">
              Project Description
            </label>

            <textarea
              value={requestInput}
              onChange={e => setRequestInput(e.target.value)}
              placeholder="Describe your actual project idea in detail..."
              rows={9}
              required
              className="w-full resize-y rounded-xl border border-slate-700 bg-slate-950 p-4 text-white placeholder:text-slate-500 outline-none focus:border-cyan-400"
            />

            <p className="text-xs text-slate-500 mt-2">
              Provide the project details you actually received from the client.
            </p>

            <button
              type="submit"
              disabled={!requestInput.trim()}
              className="mt-5 rounded-xl bg-cyan-500 px-6 py-3 font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
            >
              <Sparkles size={17} className="inline mr-2" />
              Analyze My Project
            </button>
          </form>
        </div>
      </main>
    )
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6">
        <Sparkles className="text-cyan-400 mb-4" size={36} />

        <h2 className="text-2xl font-bold mb-3">
          Analysing your project...
        </h2>

        <p className="text-slate-400 text-center">
          Gemini AI is identifying requirements and missing information.
        </p>

        <div className="mt-6">
          <LoadingSpinner />
        </div>
      </main>
    )
  }

  if (error || !analysis) {
    return (
      <main className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6">
        <h2 className="text-2xl font-bold mb-3 text-red-400">
          Analysis failed
        </h2>

        <p className="text-slate-400 mb-6 text-center">
          {error || 'Unable to analyse this project.'}
        </p>

        <button
          onClick={() => {
            setRequest('')
            setRequestInput(request)
          }}
          className="rounded-lg bg-cyan-500 px-5 py-3 font-semibold text-slate-950"
        >
          Try Again
        </button>

        <button
          onClick={() => navigate('/dashboard')}
          className="mt-4 text-cyan-400"
        >
          Back to Dashboard
        </button>
      </main>
    )
  }

  const confirmed = Array.isArray(analysis.confirmedRequirements)
    ? analysis.confirmedRequirements : []

  const missing = Array.isArray(analysis.missingInformation)
    ? analysis.missingInformation : []

  const assumptions = Array.isArray(analysis.assumptions)
    ? analysis.assumptions : []

  const questions = (
    Array.isArray(analysis.clarificationQuestions)
      ? analysis.clarificationQuestions : []
  ).map(item => getText(item, 'question')).filter(Boolean)

  const deliverables = Array.isArray(analysis.deliverables)
    ? analysis.deliverables
    : confirmed.map(item => getText(item, 'requirement')).filter(Boolean)

  const brief = finalBrief || createBrief(request, analysis)

  return (
    <main className="min-h-screen bg-slate-950 text-white px-5 py-10">
      <div className="max-w-5xl mx-auto">

        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 mb-8"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <div className="mb-10">
          <div className="flex items-center gap-3 mb-3">
            <Sparkles className="text-cyan-400" size={28} />
            <h1 className="text-3xl font-bold">Project Analysis</h1>
          </div>

          <p className="text-slate-400">
            AI-powered analysis of your actual project request.
          </p>

          <p className="text-xs text-green-400 mt-3">
            Gemini AI analysis completed successfully.
          </p>
        </div>

        <section className="rounded-xl border border-slate-800 bg-slate-900 p-6 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <FileText className="text-cyan-400" size={20} />
            <h2 className="text-xl font-semibold">Original Request</h2>
          </div>

          <p className="text-slate-300 leading-7 whitespace-pre-wrap">
            {request}
          </p>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <span className="text-sm text-green-400">
            <Sparkles size={15} className="inline mr-2" />
            AI-generated analysis
          </span>

          {projectId && (
            <span className="text-xs text-slate-500">
              Project ID: {projectId}
            </span>
          )}
        </div>

        <section className="rounded-xl border border-slate-800 bg-slate-900 p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4 text-cyan-400">
            Project Summary
          </h2>

          <p className="text-slate-300 leading-7">
            {analysis.projectSummary || 'No summary available.'}
          </p>
        </section>

        <section className="rounded-xl border border-slate-800 bg-slate-900 p-6 mb-8">
          <h2 className="text-xl font-semibold mb-5 text-green-400">
            Confirmed Requirements
          </h2>

          {confirmed.length ? (
            <div className="space-y-4">
              {confirmed.map((item, index) => (
                <div key={index} className="border-b border-slate-800 pb-3">
                  <p className="text-slate-200">
                    ✓ {getText(item, 'requirement')}
                  </p>

                  {getText(item, 'reason') && (
                    <p className="text-sm text-slate-400 mt-2">
                      Evidence: {getText(item, 'reason')}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-400">No confirmed requirements.</p>
          )}
        </section>

        <section className="rounded-xl border border-slate-800 bg-slate-900 p-6 mb-8">
          <h2 className="text-xl font-semibold mb-5 text-amber-400">
            Missing Information
          </h2>

          {missing.length ? (
            <div className="space-y-4">
              {missing.map((item, index) => (
                <div key={index} className="border-b border-slate-800 pb-3">
                  <p className="text-slate-200">
                    • {getText(item, 'item')}
                  </p>

                  {getText(item, 'importance') && (
                    <p className="text-sm text-amber-300 mt-1">
                      Importance: {getText(item, 'importance')}
                    </p>
                  )}

                  {getText(item, 'reason') && (
                    <p className="text-sm text-slate-400 mt-1">
                      {getText(item, 'reason')}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-400">
              No missing information identified.
            </p>
          )}
        </section>

        <section className="rounded-xl border border-slate-800 bg-slate-900 p-6 mb-8">
          <h2 className="text-xl font-semibold mb-5 text-purple-400">
            AI Assumptions
          </h2>

          {assumptions.length ? (
            <ul className="space-y-3">
              {assumptions.map((item, index) => (
                <li key={index} className="text-slate-300">
                  • {getText(item, 'assumption')}

                  {item.needsConfirmation && (
                    <span className="text-amber-400 text-sm">
                      {' '}— Needs confirmation
                    </span>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-slate-400">No assumptions identified.</p>
          )}
        </section>

        <div className="mb-8">
          <DeliverablesChecklist items={deliverables} />
        </div>

        <div className="mb-8">
          <ClientQuestions
            key={questionsVersion}
            questions={questions}
            onAnswersChange={setClientAnswers}
          />

          <button
            onClick={handleSubmitAnswers}
            disabled={submitting || !projectId || questions.length === 0}
            className="mt-4 rounded-lg bg-cyan-500 px-6 py-3 font-semibold text-slate-950 disabled:opacity-50"
          >
            {submitting
              ? 'Updating AI Analysis...'
              : 'Submit Answers & Re-analyse'}
          </button>

          {submitError && (
            <p className="mt-3 text-sm text-red-400">
              {submitError}
            </p>
          )}
        </div>

        <div className="mb-8">
          <EditableBrief
            key={briefVersion}
            initialBrief={brief}
          />
        </div>

      </div>
    </main>
  )
}

export default Analysis
