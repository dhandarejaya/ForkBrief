import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, FileText, Sparkles, RefreshCw } from 'lucide-react'

import EditableBrief from '../components/EditableBrief.jsx'
import ClientQuestions from '../components/ClientQuestions.jsx'
import { analyzeProject } from '../services/analysisService.js'

// Safely read text from either a string or an AI object.
function getText(item, key) {
  if (typeof item === 'string') return item
  return item?.[key] || ''
}

function Analysis() {
  const location = useLocation()
  const navigate = useNavigate()

  const request = location.state?.request || ''

  const [analysis, setAnalysis] = useState(null)
  const [projectId, setProjectId] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)
  const [clientAnswers, setClientAnswers] = useState([])

  // Send the original request to the backend.
  useEffect(() => {
    if (!request) return

    let cancelled = false

    async function fetchAnalysis() {
      setLoading(true)
      setError('')
      setAnalysis(null)
      setProjectId('')
      setClientAnswers([])

      try {
        const result = await analyzeProject(request)

        if (!cancelled) {
          setAnalysis(result.analysis)
          setProjectId(result.projectId || '')
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Something went wrong.')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchAnalysis()

    return () => {
      cancelled = true
    }
  }, [request, retryCount])

  const confirmedRequirements = Array.isArray(
    analysis?.confirmedRequirements
  )
    ? analysis.confirmedRequirements
    : []

  const missingInformation = Array.isArray(
    analysis?.missingInformation
  )
    ? analysis.missingInformation
    : []

  const assumptions = Array.isArray(analysis?.assumptions)
    ? analysis.assumptions
    : []

  const clarificationQuestions = Array.isArray(
    analysis?.clarificationQuestions
  )
    ? analysis.clarificationQuestions
    : []

  const deliverables = Array.isArray(analysis?.deliverables)
    ? analysis.deliverables
    : []

  // Prepare the final editable project brief.
  const finalBrief = useMemo(() => {
    if (!analysis) return ''

    const answeredQuestions = clientAnswers.filter(
      (item) => item.answer.trim()
    )

    return `
PROJECT BRIEF

ORIGINAL PROJECT REQUEST
${request}

PROJECT SUMMARY
${analysis.projectSummary || 'No project summary returned.'}

CONFIRMED REQUIREMENTS
${
  confirmedRequirements.length
    ? confirmedRequirements
        .map((item, index) =>
          `${index + 1}. ${getText(item, 'requirement')}
   Reason: ${getText(item, 'reason')}`
        )
        .join('\n\n')
    : 'No confirmed requirements returned.'
}

MISSING INFORMATION
${
  missingInformation.length
    ? missingInformation
        .map((item, index) =>
          `${index + 1}. ${getText(item, 'item')}
   Importance: ${getText(item, 'importance')}
   Reason: ${getText(item, 'reason')}`
        )
        .join('\n\n')
    : 'No missing information returned.'
}

ASSUMPTIONS
${
  assumptions.length
    ? assumptions
        .map((item, index) =>
          `${index + 1}. ${getText(item, 'assumption')}
   Needs confirmation: ${item.needsConfirmation ? 'Yes' : 'No'}`
        )
        .join('\n\n')
    : 'No assumptions returned.'
}

CLARIFICATION QUESTIONS
${
  clarificationQuestions.length
    ? clarificationQuestions
        .map((item, index) =>
          `${index + 1}. ${getText(item, 'question')}
   Reason: ${getText(item, 'reason')}`
        )
        .join('\n\n')
    : 'No clarification questions returned.'
}

CLIENT ANSWERS
${
  answeredQuestions.length
    ? answeredQuestions
        .map((item, index) =>
          `${index + 1}. Question: ${item.question}
   Answer: ${item.answer}`
        )
        .join('\n\n')
    : 'No client answers provided yet.'
}
`
  }, [
    analysis,
    request,
    clientAnswers,
    confirmedRequirements,
    missingInformation,
    assumptions,
    clarificationQuestions,
  ])

  if (!request) {
    return (
      <main className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6">
        <h2 className="text-2xl font-bold mb-3">
          No project request found
        </h2>

        <p className="text-slate-400 mb-6">
          Please enter a project request first.
        </p>

        <button
          onClick={() => navigate('/')}
          className="rounded-lg bg-cyan-500 px-5 py-3 font-semibold text-slate-950"
        >
          Go Home
        </button>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white px-5 py-10">
      <div className="max-w-5xl mx-auto">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 mb-8"
        >
          <ArrowLeft size={18} />
          Back to Home
        </button>

        <div className="mb-10">
          <div className="flex items-center gap-3 mb-3">
            <Sparkles className="text-cyan-400" size={28} />

            <h1 className="text-3xl font-bold">
              Project Analysis
            </h1>
          </div>

          <p className="text-slate-400">
            Review your project requirements and identify missing details.
          </p>
        </div>

        {/* Original Request */}
        <section className="rounded-xl border border-slate-800 bg-slate-900 p-6 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <FileText className="text-cyan-400" size={20} />

            <h2 className="text-xl font-semibold">
              Original Request
            </h2>
          </div>

          <p className="text-slate-300 leading-7 whitespace-pre-wrap">
            {request}
          </p>
        </section>

        {/* Loading */}
        {loading && (
          <section className="rounded-xl border border-cyan-500/30 bg-slate-900 p-10 mb-8 text-center">
            <div className="flex justify-center mb-4">
              <RefreshCw className="text-cyan-400 animate-spin" size={35} />
            </div>

            <h2 className="text-xl font-semibold">
              Gemini is analyzing your project...
            </h2>

            <p className="text-slate-400 mt-2">
              Identifying requirements, assumptions and missing information.
            </p>
          </section>
        )}

        {/* Error */}
        {error && !loading && (
          <section className="rounded-xl border border-red-500/30 bg-slate-900 p-6 mb-8">
            <h2 className="text-xl font-semibold text-red-400">
              Analysis failed
            </h2>

            <p className="text-slate-300 mt-3">
              {error}
            </p>

            <p className="text-sm text-slate-400 mt-2">
              Check that your backend is running and its database and Gemini
              configuration are correct.
            </p>

            <button
              onClick={() => setRetryCount((count) => count + 1)}
              className="mt-5 rounded-lg bg-cyan-500 px-5 py-3 font-semibold text-slate-950"
            >
              Try Again
            </button>
          </section>
        )}

        {/* Dynamic Gemini response */}
        {analysis && !loading && (
          <>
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

            {/* Project Summary */}
            <section className="rounded-xl border border-slate-800 bg-slate-900 p-6 mb-8">
              <h2 className="text-xl font-semibold text-cyan-400 mb-4">
                Project Summary
              </h2>

              <p className="text-slate-300 leading-7">
                {analysis.projectSummary || 'No summary available.'}
              </p>
            </section>

            {/* Confirmed Requirements */}
            <section className="rounded-xl border border-slate-800 bg-slate-900 p-6 mb-8">
              <h2 className="text-xl font-semibold mb-5 text-green-400">
                Confirmed Requirements
              </h2>

              {confirmedRequirements.length > 0 ? (
                <div className="space-y-4">
                  {confirmedRequirements.map((item, index) => (
                    <div key={index} className="flex gap-3">
                      <span className="text-green-400">✓</span>

                      <div>
                        <p className="text-slate-200 font-medium">
                          {getText(item, 'requirement')}
                        </p>

                        {getText(item, 'reason') && (
                          <p className="text-sm text-slate-400 mt-1">
                            {getText(item, 'reason')}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-400">
                  No confirmed requirements returned.
                </p>
              )}
            </section>

            {/* Missing Information */}
            <section className="rounded-xl border border-slate-800 bg-slate-900 p-6 mb-8">
              <h2 className="text-xl font-semibold mb-5 text-red-400">
                Missing Information
              </h2>

              {missingInformation.length > 0 ? (
                <div className="space-y-4">
                  {missingInformation.map((item, index) => (
                    <div
                      key={index}
                      className="border-b border-slate-800 pb-4 last:border-0"
                    >
                      <p className="text-slate-200 font-medium">
                        {getText(item, 'item')}
                      </p>

                      <p className="text-sm text-amber-400 mt-1">
                        Importance: {getText(item, 'importance')}
                      </p>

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
                  No missing information returned.
                </p>
              )}
            </section>

            {/* Assumptions */}
            <section className="rounded-xl border border-slate-800 bg-slate-900 p-6 mb-8">
              <h2 className="text-xl font-semibold mb-5 text-amber-400">
                Assumptions
              </h2>

              {assumptions.length > 0 ? (
                <ul className="space-y-3">
                  {assumptions.map((item, index) => (
                    <li key={index} className="text-slate-300">
                      <span className="text-amber-400 mr-2">•</span>
                      {getText(item, 'assumption')}

                      {item.needsConfirmation && (
                        <span className="block text-xs text-amber-400 mt-1 ml-4">
                          Needs client confirmation
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-slate-400">
                  No assumptions returned.
                </p>
              )}
            </section>

            {/* Deliverables - shown when backend returns them */}
            {deliverables.length > 0 && (
              <section className="rounded-xl border border-slate-800 bg-slate-900 p-6 mb-8">
                <h2 className="text-xl font-semibold mb-5 text-cyan-400">
                  Deliverables
                </h2>

                <ul className="space-y-3">
                  {deliverables.map((item, index) => (
                    <li key={index} className="text-slate-300">
                      <span className="text-cyan-400 mr-2">✓</span>
                      {getText(item, 'deliverable')}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Client Questions */}
            <div className="mb-8">
              <ClientQuestions
                questions={clarificationQuestions
                  .map((item) => getText(item, 'question'))
                  .filter(Boolean)}
                onAnswersChange={setClientAnswers}
              />
            </div>

            {/* Editable Brief */}
            <div className="mb-8">
              <EditableBrief initialBrief={finalBrief} />
            </div>
          </>
        )}
      </div>
    </main>
  )
}

export default Analysis
