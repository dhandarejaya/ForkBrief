import { useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, FileText, Sparkles } from 'lucide-react'

import DeliverablesChecklist from '../components/DeliverablesChecklist.jsx'
import EditableBrief from '../components/EditableBrief.jsx'
import ClientQuestions from '../components/ClientQuestions.jsx'

function generateAnalysis(request) {
  const text = request.toLowerCase()

  const confirmed = []
  const evidence = []
  const unclear = []
  const missing = []
  const deliverables = []
  const questions = []

  function addConfirmed(description, pattern) {
    confirmed.push(description)

    const match = request.match(pattern)

    if (match) {
      evidence.push({
        requirement: description,
        quote: match[0],
      })
    }
  }

  // Identify confirmed requirements

  if (text.includes('website') || text.includes('web app')) {
    addConfirmed(
      'A website or web application is required.',
      /website|web app/i
    )
    deliverables.push('Website structure and pages')
    deliverables.push('Responsive website layout')
  }

  if (text.includes('login') || text.includes('sign up') || text.includes('signup')) {
    addConfirmed('User authentication is required.', /login|sign\s?up|signup/i)
    deliverables.push('User login and signup')
  }

  if (text.includes('payment') || text.includes('checkout')) {
    addConfirmed(
      'Payment or checkout functionality is required.',
      /payment|checkout/i
    )
    deliverables.push('Payment or checkout functionality')
  }

  if (text.includes('cart') || text.includes('shopping')) {
    addConfirmed(
      'Shopping or cart functionality is required.',
      /cart|shopping/i
    )
    deliverables.push('Shopping cart')
  }

  if (text.includes('product')) {
    addConfirmed('Product-related functionality is required.', /product/i)
    deliverables.push('Product listing and details')
  }

  if (text.includes('admin')) {
    addConfirmed('An admin-related feature is required.', /admin/i)
    deliverables.push('Admin dashboard')
  }

  if (text.includes('mobile app') || text.includes('android') || text.includes('ios')) {
    addConfirmed('A mobile application is required.', /mobile app|android|ios/i)
    deliverables.push('Mobile application interface')
  }

  if (text.includes('database') || text.includes('store data')) {
    addConfirmed('Data storage is required.', /database|store data/i)
    deliverables.push('Database and data storage')
  }

  if (text.includes('booking') || text.includes('appointment')) {
    addConfirmed(
      'Booking or appointment functionality is required.',
      /booking|appointment/i
    )
    deliverables.push('Booking and appointment management')
  }

  if (text.includes('chat') || text.includes('messaging')) {
    addConfirmed('Chat or messaging functionality is required.', /chat|messaging/i)
    deliverables.push('Messaging functionality')
  }

  if (text.includes('search')) {
    addConfirmed('Search functionality is required.', /search/i)
    deliverables.push('Search feature')
  }

  if (text.includes('notification')) {
    addConfirmed('Notifications are required.', /notification/i)
    deliverables.push('Notification system')
  }

  if (text.includes('dashboard')) {
    addConfirmed('A dashboard is required.', /dashboard/i)
    deliverables.push('Dashboard interface')
  }

  if (text.includes('ai') || text.includes('artificial intelligence')) {
    addConfirmed('AI-related functionality is required.', /artificial intelligence|ai/i)
    deliverables.push('AI-powered functionality')
  }

  if (confirmed.length === 0) {
    confirmed.push('The user has provided a project request.')
    unclear.push('The exact features and expected functionality need clarification.')
  }

  // Identify missing decisions

  const missingTopics = [
    {
      words: ['deadline', 'date', 'days', 'weeks', 'months'],
      question: 'What is the expected project deadline?',
    },
    {
      words: ['budget', 'cost', 'price'],
      question: 'What is the estimated project budget?',
    },
    {
      words: ['design', 'color', 'theme', 'ui'],
      question: 'Do you have any preferred design, colors or references?',
    },
    {
      words: ['user', 'customer', 'student', 'admin'],
      question: 'Who are the intended users of this project?',
    },
    {
      words: ['payment', 'checkout'],
      question: 'Which payment methods should be supported?',
    },
    {
      words: ['database', 'store data'],
      question: 'What information needs to be stored?',
    },
  ]

  missingTopics.forEach((topic) => {
    const mentioned = topic.words.some((word) => text.includes(word))

    if (!mentioned) {
      missing.push(topic.question)
      questions.push(topic.question)
    }
  })

  // Detect vague words

  const vagueWords = [
    'modern',
    'beautiful',
    'user friendly',
    'quickly',
    'easy',
    'advanced',
    'attractive',
    'professional',
  ]

  vagueWords.forEach((word) => {
    if (text.includes(word)) {
      unclear.push(
        `The term "${word}" is subjective and needs a clearer definition.`
      )

      questions.push(
        `What exactly do you mean by "${word}" in this project?`
      )
    }
  })

  if (!text.includes('feature') && !text.includes('functionality')) {
    unclear.push('The complete list of expected features is not specified.')
    questions.push('Can you describe the main features you expect?')
  }

  if (questions.length === 0) {
    questions.push('Are there any additional requirements not mentioned?')
  }

  if (deliverables.length === 0) {
    deliverables.push('Detailed project requirements document')
    deliverables.push('Project scope and feature definition')
  }

  const brief = `
PROJECT BRIEF

Original Request:
${request}

CONFIRMED REQUIREMENTS
${confirmed.map((item) => '- ' + item).join('\n')}

REQUIREMENT EVIDENCE
${evidence.map((item) => `- ${item.requirement} — Original words: "${item.quote}"`).join('\n')}

UNCLEAR REQUIREMENTS
${unclear.map((item) => '- ' + item).join('\n')}

MISSING DECISIONS
${missing.map((item) => '- ' + item).join('\n')}

DELIVERABLES
${deliverables.map((item) => '- ' + item).join('\n')}

CLIENT QUESTIONS
${questions.map((item) => '- ' + item).join('\n')}
`

  return {
    confirmed,
    evidence,
    unclear,
    missing,
    deliverables,
    questions,
    brief,
  }
}

function Analysis() {
  const location = useLocation()
  const navigate = useNavigate()

  const request = location.state?.request || ''

  const analysis = useMemo(
    () => generateAnalysis(request),
    [request]
  )

  // Store client questions and answers
  const [clientAnswers, setClientAnswers] = useState([])

  // Add answered questions to the final brief
  const answeredQuestions = clientAnswers.filter(
    (item) => item.answer.trim()
  )

  const finalBrief = `
${analysis.brief}

CLIENT CLARIFICATION ANSWERS

${
  answeredQuestions.length > 0
    ? answeredQuestions
        .map(
          (item, index) =>
            `${index + 1}. Question: ${item.question}\n   Answer: ${item.answer}`
        )
        .join('\n\n')
    : 'No client answers provided yet.'
}
`

  if (!request) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6">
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
      </div>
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

          <p className="text-xs text-amber-400 mt-3">
            Demo analysis — intelligent AI analysis will be connected through the backend.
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

        {/* Confirmed Requirements */}

        <section className="rounded-xl border border-slate-800 bg-slate-900 p-6 mb-8">
          <h2 className="text-xl font-semibold mb-5 text-green-400">
            Confirmed Requirements
          </h2>

          <ul className="space-y-3">
            {analysis.confirmed.map((item, index) => (
              <li key={index} className="flex gap-3 text-slate-300">
                <span className="text-green-400">✓</span>
                {item}
              </li>
            ))}
          </ul>
        </section>

        {/* Requirement Evidence */}

        <section className="rounded-xl border border-slate-800 bg-slate-900 p-6 mb-8">
          <h2 className="text-xl font-semibold mb-5 text-cyan-400">
            Requirement Evidence
          </h2>

          {analysis.evidence.length > 0 ? (
            <div className="space-y-3">
              {analysis.evidence.map((item, index) => (
                <div
                  key={index}
                  className="rounded-lg border border-slate-800 bg-slate-950 p-4"
                >
                  <p className="font-medium text-slate-200">
                    {item.requirement}
                  </p>

                  <p className="mt-2 text-sm text-slate-400">
                    Found in your request:
                  </p>

                  <p className="mt-1 text-sm text-cyan-300">
                    "{item.quote}"
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-400">
              No matching evidence found in the original request.
            </p>
          )}
        </section>

        {/* Unclear Requirements */}

        <section className="rounded-xl border border-slate-800 bg-slate-900 p-6 mb-8">
          <h2 className="text-xl font-semibold mb-5 text-amber-400">
            Unclear Requirements
          </h2>

          {analysis.unclear.length > 0 ? (
            <ul className="space-y-3">
              {analysis.unclear.map((item, index) => (
                <li key={index} className="text-slate-300">
                  • {item}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-slate-400">
              No obvious unclear terms detected.
            </p>
          )}
        </section>

        {/* Missing Decisions */}

        <section className="rounded-xl border border-slate-800 bg-slate-900 p-6 mb-8">
          <h2 className="text-xl font-semibold mb-5 text-red-400">
            Missing Decisions
          </h2>

          {analysis.missing.length > 0 ? (
            <ul className="space-y-3">
              {analysis.missing.map((item, index) => (
                <li key={index} className="text-slate-300">
                  • {item}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-slate-400">
              No missing decisions detected by the demo rules.
            </p>
          )}
        </section>

        {/* Deliverables */}

        <div className="mb-8">
          <DeliverablesChecklist items={analysis.deliverables} />
        </div>

        {/* Client Questions */}

        <div className="mb-8">
          <ClientQuestions
            questions={analysis.questions}
            onAnswersChange={setClientAnswers}
          />
        </div>

        {/* Editable Brief */}

        <div className="mb-8">
          <EditableBrief initialBrief={finalBrief} />
        </div>

      </div>
    </main>
  )
}

export default Analysis
