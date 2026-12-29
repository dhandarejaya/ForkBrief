
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Sparkles, LayoutDashboard, FolderOpen, History, UserRound,
  Plus, Search, FileText, Clock, ArrowUpRight, LogOut,
  Menu, X, Settings
} from 'lucide-react'

function Dashboard() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)

  // Temporary demo projects for frontend development
  const projects = [
    {
      id: 1,
      name: 'E-commerce Website',
      description: 'Online shopping platform with product listing and payments.',
      date: 'Today',
      status: 'Completed',
    },
    {
      id: 2,
      name: 'College Event Management',
      description: 'Platform for managing college events and registrations.',
      date: 'Yesterday',
      status: 'In Progress',
    },
    {
      id: 3,
      name: 'Food Delivery App',
      description: 'Mobile application for ordering food online.',
      date: '2 days ago',
      status: 'Completed',
    },
  ]

  const filteredProjects = projects.filter((project) =>
    project.name.toLowerCase().includes(search.toLowerCase())
  )

  const stats = [
    { title: 'Total Projects', value: '12', icon: FolderOpen },
    { title: 'Analyses Completed', value: '08', icon: FileText },
    { title: 'In Progress', value: '04', icon: Clock },
  ]

  const navigation = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { name: 'My Projects', icon: FolderOpen, path: '/projects' },
    { name: 'History', icon: History, path: '/history' },
    { name: 'Profile', icon: UserRound, path: '/profile' },
    { name: 'Settings', icon: Settings, path: '/settings' },
  ]

  return (
    <div className="min-h-screen bg-slate-950 text-white flex">

      {/* Mobile menu button */}
      <button
        onClick={() => setMenuOpen(!menuOpen)}
        className="fixed top-4 right-4 z-50 lg:hidden bg-slate-800 p-2 rounded-lg"
        aria-label="Toggle navigation"
      >
        {menuOpen ? <X /> : <Menu />}
      </button>

      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-slate-900 border-r border-slate-800 p-6 flex flex-col transition-transform duration-300 ${
        menuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        <Link to="/" className="flex items-center gap-2 text-2xl font-bold mb-12">
          <Sparkles className="text-cyan-400" />
          ForkReady<span className="text-cyan-400">.</span>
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
                onClick={() => setMenuOpen(false)}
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
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-3 text-slate-400 hover:text-red-400 px-4 py-3"
          >
            <LogOut size={19} />
            Back to Home
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-5 sm:p-8 lg:p-10">

        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 mb-10">
          <div>
            <p className="text-cyan-400 text-sm font-medium mb-2">
              YOUR WORKSPACE
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold">
              Welcome back!
            </h1>
            <p className="text-slate-400 mt-2">
              Here's what's happening with your projects.
            </p>
          </div>

          <button
            onClick={() => navigate('/')}
            className="flex items-center justify-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold px-5 py-3 rounded-xl transition"
          >
            <Plus size={19} />
            New Analysis
          </button>
        </header>

        {/* Statistics */}
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 mb-10">
          {stats.map((stat) => {
            const Icon = stat.icon
            return (
              <div
                key={stat.title}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-6"
              >
                <div className="flex justify-between items-center mb-5">
                  <p className="text-slate-400">{stat.title}</p>
                  <div className="bg-cyan-500/10 text-cyan-400 p-3 rounded-xl">
                    <Icon size={21} />
                  </div>
                </div>
                <h2 className="text-3xl font-bold">{stat.value}</h2>
              </div>
            )
          })}
        </section>

        {/* Recent Projects */}
        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-7">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-7">
            <div>
              <h2 className="text-xl font-bold">Recent Projects</h2>
              <p className="text-sm text-slate-400 mt-1">
                Your latest project analyses.
              </p>
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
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
            {filteredProjects.length > 0 ? (
              filteredProjects.map((project) => (
                <div
                  key={project.id}
                  className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between bg-slate-800/60 border border-slate-700/70 rounded-xl p-4 hover:border-cyan-500/40 transition"
                >
                  <div className="flex items-start gap-4">
                    <div className="bg-cyan-500/10 text-cyan-400 p-3 rounded-xl">
                      <FileText size={22} />
                    </div>

                    <div>
                      <h3 className="font-semibold">{project.name}</h3>
                      <p className="text-sm text-slate-400 mt-1">
                        {project.description}
                      </p>
                      <p className="text-xs text-slate-500 mt-2">
                        {project.date}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <span className={`text-xs px-3 py-1.5 rounded-full ${
                      project.status === 'Completed'
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : 'bg-amber-500/10 text-amber-400'
                    }`}>
                      {project.status}
                    </span>

                    <button
                      onClick={() => navigate('/history')}
                      className="text-cyan-400 hover:text-cyan-300"
                      aria-label={`View ${project.name}`}
                    >
                      <ArrowUpRight size={20} />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-slate-400 py-10">
                No projects found.
              </p>
            )}
          </div>

          <Link
            to="/projects"
            className="flex items-center justify-center gap-2 text-cyan-400 hover:text-cyan-300 mt-7 font-medium"
          >
            View All Projects <ArrowUpRight size={17} />
          </Link>
        </section>

        {/* Bottom Information */}
        <section className="mt-8 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/20 rounded-2xl p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div>
              <h2 className="text-xl font-bold mb-2">
                Have a new project idea?
              </h2>
              <p className="text-slate-400 text-sm">
                Turn your vague requirements into a clear project brief.
              </p>
            </div>

            <button
              onClick={() => navigate('/')}
              className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold px-5 py-3 rounded-xl"
            >
              Start Analyzing <ArrowUpRight className="inline ml-1" size={17} />
            </button>
          </div>
        </section>

        <footer className="text-center text-sm text-slate-500 mt-10">
          © 2026 ForkReady. Turn ideas into actionable briefs.
        </footer>
      </main>
    </div>
  )
}

export default Dashboard
