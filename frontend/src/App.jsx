
import { useState } from 'react'
import { Routes, Route, useNavigate, Link } from 'react-router-dom'
import { Sparkles, ArrowRight, FileText } from 'lucide-react'
import Analysis from './pages/Analysis.jsx'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Projects from './pages/Projects.jsx'
import History from './pages/History.jsx'
import Profile from './pages/Profile.jsx'
import Settings from './pages/Settings.jsx'
function Home() {
  const [request, setRequest] = useState('')
  const navigate = useNavigate()

  function handleAnalyze() {
    if (request.trim().length < 20) {
      alert('Please enter a more detailed project request (at least 20 characters).')
      return
    }

    navigate('/analysis', {
      state: { request: request.trim() },
    })
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">

      {/* NAVBAR */}
      <nav className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 px-6 py-5 md:px-8">

        <Link to="/" className="text-2xl font-bold text-cyan-400">
          ForkReady<span className="text-white">.</span>
        </Link>

        <div className="hidden items-center gap-8 text-slate-300 md:flex">
          <a href="#home" className="transition hover:text-cyan-400">
            Home
          </a>

          <a href="#how-it-works" className="transition hover:text-cyan-400">
            How it works
          </a>

          <a href="#analyzer" className="transition hover:text-cyan-400">
            Analyzer
          </a>
        </div>

        {/* Optional Login and Signup */}
        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-semibold text-white transition hover:border-cyan-400 hover:text-cyan-400"
          >
            Login
          </Link>

          <Link
            to="/signup"
            className="rounded-lg bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
          >
            Sign Up
          </Link>
        </div>

      </nav>

      {/* HERO SECTION */}
      <main id="home" className="mx-auto max-w-5xl px-6 py-20 text-center">

        <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-2 text-sm text-cyan-300">
          <Sparkles size={16} />
          AI-powered project clarity
        </div>

        <h2 className="mt-8 text-4xl font-bold leading-tight md:text-6xl">
          Turn vague ideas into
          <span className="block text-cyan-400">
            clear project briefs.
          </span>
        </h2>

        <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-slate-400">
          Transform unclear project requests into structured,
          actionable plans with ForkReady.
          No account required. Start analysing instantly.
        </p>

        {/* ANALYZER */}
        <section
          id="analyzer"
          className="mx-auto mt-14 max-w-3xl rounded-2xl border border-slate-800 bg-slate-900 p-6 text-left shadow-xl"
        >

          <div className="mb-4 flex items-center gap-3">
            <div className="rounded-lg bg-cyan-500/10 p-3 text-cyan-400">
              <FileText size={22} />
            </div>

            <div>
              <h3 className="text-lg font-semibold">
                Project Request Analyzer
              </h3>
              <p className="text-sm text-slate-400">
                Paste your client's project request below.
              </p>
            </div>
          </div>

          <textarea
            value={request}
            onChange={(e) => setRequest(e.target.value)}
            placeholder="Example: I want a modern website for my business with login, product pages and payment options..."
            className="min-h-40 w-full resize-y rounded-xl border border-slate-700 bg-slate-950 p-4 text-white outline-none placeholder:text-slate-500 focus:border-cyan-400"
          />

          <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

            <p className="text-sm text-slate-500">
              {request.length} characters
            </p>

            <button
              onClick={handleAnalyze}
              disabled={request.trim().length < 20}
              className="flex items-center justify-center gap-2 rounded-lg bg-cyan-500 px-6 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Analyze Request
              <ArrowRight size={18} />
            </button>

          </div>

          <p className="mt-3 text-xs text-slate-500">
            No login required to analyse your project.
          </p>

        </section>

        {/* HOW IT WORKS */}
        <section id="how-it-works" className="mt-24">

          <h3 className="text-3xl font-bold">
            How <span className="text-cyan-400">ForkReady</span> works
          </h3>

          <p className="mt-3 text-slate-400">
            Three simple steps to turn unclear ideas into actionable plans.
          </p>

          <div className="mt-10 grid gap-6 text-left md:grid-cols-3">

            {[
              [
                '01',
                'Paste Request',
                'Enter the project description shared by your client.',
              ],
              [
                '02',
                'AI Analysis',
                'Identify confirmed requirements and missing details.',
              ],
              [
                '03',
                'Get Clear Brief',
                'Review, edit and copy your structured project brief.',
              ],
            ].map(([number, title, description]) => (

              <div
                key={number}
                className="rounded-xl border border-slate-800 bg-slate-900 p-6 transition hover:border-cyan-500/50"
              >
                <span className="text-2xl font-bold text-cyan-400">
                  {number}
                </span>

                <h4 className="mt-4 text-lg font-semibold">
                  {title}
                </h4>

                <p className="mt-2 text-sm leading-6 text-slate-400">
                  {description}
                </p>
              </div>

            ))}

          </div>
        </section>

        {/* ACCOUNT CTA */}
        <section className="mt-24 rounded-2xl border border-cyan-500/20 bg-cyan-500/5 p-8">

          <Sparkles className="mx-auto text-cyan-400" size={30} />

          <h3 className="mt-4 text-2xl font-bold">
            Want to save your project history?
          </h3>

          <p className="mx-auto mt-3 max-w-xl text-slate-400">
            Create a free account to access your saved projects and briefs
            across devices. You can continue using ForkReady without an account.
          </p>

          <Link
            to="/signup"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-6 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400"
          >
            Create Free Account
            <ArrowRight size={18} />
          </Link>

        </section>

      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-800 px-6 py-6 text-center text-sm text-slate-500">
        © 2026 ForkReady. Turning unclear ideas into clear plans.
      </footer>

    </div>
  )
}

function App() {
  return (
    <Routes>
      {/* Public pages: accessible without login */}
      <Route path="/" element={<Home />} />
      <Route path="/analysis" element={<Analysis />} />

      {/* Optional account pages */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      {/* Unknown routes return to Home */}
      <Route path="*" element={<Home />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/projects" element={<Projects />} />
<Route path="/history" element={<History />} />
<Route path="/profile" element={<Profile />} />
<Route path="/settings" element={<Settings />} />
    </Routes>
  )
}

export default App
