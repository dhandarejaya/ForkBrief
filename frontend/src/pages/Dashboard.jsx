
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Sparkles, LayoutDashboard, FolderOpen, History, UserRound,
  Plus, Search, FileText, Clock, ArrowUpRight, LogOut,
  Menu, X, Settings, CheckCircle2
} from 'lucide-react'

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/+$/, '')

function Dashboard() {
  const navigate = useNavigate()

  const [search, setSearch] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const user = JSON.parse(
    localStorage.getItem('forkbrief_user') || '{}'
  )

  useEffect(() => {
    const fetchProjects = async () => {
      const token = localStorage.getItem('forkbrief_token')

      // Guest users can open Dashboard without login.
      if (!token) {
        setProjects([])
        setLoading(false)
        setError('')
        return
      }

      try {
        setLoading(true)
        setError('')

        const response = await fetch(
          `${API_BASE_URL}/api/projects`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        const data = await response.json()

        if (response.status === 401) {
          localStorage.removeItem('forkbrief_token')
          localStorage.removeItem('forkbrief_user')

          setProjects([])
          setError('Your session has expired. Please login again to access saved projects.')
          return
        }

        if (!response.ok || !data.success) {
          throw new Error(data.message || 'Unable to load projects.')
        }

        setProjects(Array.isArray(data.projects) ? data.projects : [])

      } catch (err) {
        setError(err.message || 'Unable to load projects.')
      } finally {
        setLoading(false)
      }
    }

    fetchProjects()
  }, [navigate])

  const handleLogout = () => {
    localStorage.removeItem('forkbrief_token')
    localStorage.removeItem('forkbrief_user')
    navigate('/dashboard')
    window.location.reload()
  }

  const closeMenu = () => setMenuOpen(false)

  const openAnalysis = () => {
    closeMenu()
    navigate('/analysis')
  }

  const getStatus = (status) => {
    switch (status) {
      case 'completed':
        return 'Completed'
      case 'awaiting_answers':
        return 'Awaiting Answers'
      case 'analyzed':
        return 'Analyzed'
      default:
        return status || 'Unknown'
    }
  }

  const getProjectName = (description = '') => {
    const words = description.trim().split(/\s+/)
    return words.slice(0, 7).join(' ') +
      (words.length > 7 ? '...' : '')
  }

  const formatDate = (date) => {
    if (!date) return 'Date unavailable'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Date unavailable'
    }

    return parsedDate.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  const filteredProjects = projects.filter((project) => {
    const text = [
      project.projectDescription,
      project.projectSummary
    ].filter(Boolean).join(' ').toLowerCase()

    return text.includes(search.trim().toLowerCase())
  })

  const statCards = [
    {
      title: 'Total Projects',
      value: projects.length,
      icon: FolderOpen,
      color: 'text-cyan-400',
      bg: 'bg-cyan-500/10'
    },
    {
      title: 'Analyses Completed',
      value: projects.filter(
        project => project.status === 'completed'
      ).length,
      icon: CheckCircle2,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10'
    },
    {
      title: 'In Progress',
      value: projects.filter(
        project => project.status === 'awaiting_answers'
      ).length,
      icon: Clock,
      color: 'text-amber-400',
      bg: 'bg-amber-500/10'
    }
  ]

  const navigation = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { name: 'My Projects', icon: FolderOpen, path: '/projects' },
    { name: 'History', icon: History, path: '/history' },
    { name: 'Profile', icon: UserRound, path: '/profile' },
    { name: 'Settings', icon: Settings, path: '/settings' }
  ]

  return (
    <div className="min-h-screen bg-slate-950 text-white flex">

      {menuOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={closeMenu}
        />
      )}

      <button
        onClick={() => setMenuOpen(!menuOpen)}
        className="fixed top-4 right-4 z-50 lg:hidden bg-slate-800 p-2.5 rounded-xl border border-slate-700"
        aria-label="Toggle navigation"
      >
        {menuOpen ? <X size={22} /> : <Menu size={22} />}
      </button>

      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 shrink-0
        bg-slate-900 border-r border-slate-800 p-6 flex flex-col
        transition-transform duration-300
        ${menuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <Link
          to="/dashboard"
          onClick={closeMenu}
          className="flex items-center gap-2 text-2xl font-bold mb-12"
        >
          <Sparkles className="text-cyan-400" size={27} />
          ForkBrief<span className="text-cyan-400">.</span>
        </Link>

        <p className="text-xs text-slate-500 uppercase tracking-widest mb-4">
          Workspace
        </p>

        <nav className="space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon

            return (
              <Link
                key={item.name}
                to={item.path}
                onClick={closeMenu}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition ${
                  item.name === 'Dashboard'
                    ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon size={19} />
                {item.name}
              </Link>
            )
          })}
        </nav>

        <div className="mt-auto border-t border-slate-800 pt-5">
          {localStorage.getItem('forkbrief_token') ? (
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 text-slate-400 hover:text-red-400 px-4 py-3 transition"
            >
              <LogOut size={19} />
              Logout
            </button>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-3 text-slate-400 hover:text-cyan-400 px-4 py-3 transition"
            >
              <LogOut size={19} />
              Login
            </Link>
          )}
        </div>
      </aside>

      <main className="flex-1 min-w-0 p-5 sm:p-8 lg:p-10">

        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 mb-10">
          <div>
            <p className="text-cyan-400 text-sm font-semibold mb-2">
              YOUR WORKSPACE
            </p>

            <h1 className="text-3xl sm:text-4xl font-bold">
              Welcome back{user.name ? `, ${user.name}` : ''}!
            </h1>

            <p className="text-slate-400 mt-2">
              Manage your ideas and track your project progress.
            </p>
          </div>

          <button
            onClick={openAnalysis}
            className="flex items-center justify-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold px-5 py-3 rounded-xl transition"
          >
            <Plus size={19} />
            Analysis
          </button>
        </header>

        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 mb-10">
          {statCards.map((stat) => {
            const Icon = stat.icon

            return (
              <div
                key={stat.title}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-cyan-500/30 transition"
              >
                <div className="flex justify-between items-center mb-5">
                  <p className="text-slate-400">{stat.title}</p>

                  <div className={`${stat.bg} ${stat.color} p-3 rounded-xl`}>
                    <Icon size={21} />
                  </div>
                </div>

                <h2 className="text-3xl font-bold">
                  {loading ? '...' : error ? '—' : stat.value}
                </h2>
              </div>
            )
          })}
        </section>

        <section className="mb-10 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/20 rounded-2xl p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div>
              <div className="flex items-center gap-2 text-cyan-400 mb-3">
                <Sparkles size={19} />
                <span className="text-sm font-semibold">
                  AI PROJECT ANALYST
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-bold mb-2">
                Have a new project idea?
              </h2>

              <p className="text-slate-400 text-sm">
                Transform unclear requirements into structured project briefs.
              </p>
            </div>

            <button
              onClick={openAnalysis}
              className="shrink-0 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold px-5 py-3 rounded-xl transition"
            >
              Start Analyzing
              <ArrowUpRight className="inline ml-2" size={17} />
            </button>
          </div>
        </section>

        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-7">

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-7">
            <div>
              <h2 className="text-xl font-bold">Recent Projects</h2>
              <p className="text-sm text-slate-400 mt-1">
                Your latest saved project analyses.
              </p>
            </div>

            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                size={18}
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search projects..."
                className="w-full sm:w-64 bg-slate-800 border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-sm outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div className="space-y-4">

            {loading && (
              <div className="text-center py-12">
                <div className="w-9 h-9 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="text-slate-400">
                  Loading projects from database...
                </p>
              </div>
            )}

            {!loading && error && (
              <div className="text-center py-12">
                <p className="text-red-400 font-medium">{error}</p>
                <button
                  onClick={() => window.location.reload()}
                  className="mt-4 text-cyan-400 hover:text-cyan-300"
                >
                  Try Again
                </button>
              </div>
            )}

            {!loading && !error && (
              filteredProjects.length > 0 ? (
                filteredProjects.slice(0, 5).map((project) => (
                  <div
                    key={project._id}
                    className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between bg-slate-800/60 border border-slate-700/70 rounded-xl p-4 hover:border-cyan-500/40 transition"
                  >
                    <div className="flex items-start gap-4">
                      <div className="bg-cyan-500/10 text-cyan-400 p-3 rounded-xl">
                        <FileText size={22} />
                      </div>

                      <div className="min-w-0">
                        <h3 className="font-semibold break-words">
                          {getProjectName(project.projectDescription)}
                        </h3>

                        <p className="text-sm text-slate-400 mt-1 break-words">
                          {project.projectSummary || project.projectDescription}
                        </p>

                        <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
                          <Clock size={13} />
                          {formatDate(project.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4">
                      <span
                        className={`text-xs px-3 py-1.5 rounded-full ${
                          project.status === 'completed'
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : project.status === 'awaiting_answers'
                              ? 'bg-amber-500/10 text-amber-400'
                              : 'bg-cyan-500/10 text-cyan-400'
                        }`}
                      >
                        {getStatus(project.status)}
                      </span>

                      <button
                        onClick={() => navigate('/projects')}
                        className="text-cyan-400 hover:text-cyan-300"
                        aria-label="View projects"
                      >
                        <ArrowUpRight size={20} />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12">
                  <FolderOpen
                    size={35}
                    className="mx-auto text-slate-600 mb-3"
                  />
                  <p className="text-slate-400">
                    {search
                      ? 'No matching projects found.'
                      : 'No projects available in the database.'}
                  </p>
                </div>
              )
            )}
          </div>

          <Link
            to="/projects"
            className="flex items-center justify-center gap-2 text-cyan-400 hover:text-cyan-300 mt-7 font-medium"
          >
            View All Projects
            <ArrowUpRight size={17} />
          </Link>
        </section>

        <footer className="text-center text-sm text-slate-500 mt-10">
          © 2026 ForkBrief. Big Ideas Deserve Clear Plans.
        </footer>

      </main>
    </div>
  )
}

export default Dashboard
