
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  FolderOpen,
  Search,
  Plus,
  FileText,
  Clock,
  CheckCircle,
} from 'lucide-react'

const projects = [
  {
    id: 1,
    name: 'E-commerce Website',
    description: 'Online shopping website with login and payment.',
    status: 'Completed',
    date: 'Today',
  },
  {
    id: 2,
    name: 'College Event Management',
    description: 'Platform to manage college events and registrations.',
    status: 'In Progress',
    date: 'Yesterday',
  },
  {
    id: 3,
    name: 'Food Delivery App',
    description: 'Mobile application for food ordering.',
    status: 'Completed',
    date: '2 days ago',
  },
]

function Projects() {
  const [search, setSearch] = useState('')

  const filteredProjects = projects.filter((project) =>
    project.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 md:p-10">
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-2 text-cyan-400 mb-8 hover:text-cyan-300"
      >
        <ArrowLeft size={18} /> Back to Dashboard
      </Link>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">My Projects</h1>
          <p className="text-slate-400 mt-2">
            Manage and view your project briefs.
          </p>
        </div>

        <Link
          to="/"
          className="inline-flex items-center justify-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold px-5 py-3 rounded-xl"
        >
          <Plus size={18} /> New Project
        </Link>
      </div>

      <div className="relative max-w-md mb-8">
        <Search className="absolute left-4 top-3.5 text-slate-400" size={18} />
        <input
          type="text"
          placeholder="Search projects..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-slate-900 border border-slate-700 rounded-xl py-3 pl-11 pr-4 outline-none focus:border-cyan-400"
        />
      </div>

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filteredProjects.map((project) => (
          <div
            key={project.id}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-cyan-500/50 transition"
          >
            <div className="flex justify-between items-start mb-5">
              <div className="bg-cyan-500/10 text-cyan-400 p-3 rounded-xl">
                <FolderOpen size={24} />
              </div>

              <span
                className={`text-xs px-3 py-1 rounded-full ${
                  project.status === 'Completed'
                    ? 'bg-green-500/10 text-green-400'
                    : 'bg-yellow-500/10 text-yellow-400'
                }`}
              >
                {project.status}
              </span>
            </div>

            <h2 className="text-lg font-semibold mb-2">{project.name}</h2>
            <p className="text-sm text-slate-400 mb-5">
              {project.description}
            </p>

            <div className="flex items-center justify-between text-sm text-slate-500 border-t border-slate-800 pt-4">
              <span className="flex items-center gap-2">
                <Clock size={15} /> {project.date}
              </span>
              <FileText size={18} />
            </div>
          </div>
        ))}
      </div>

      {filteredProjects.length === 0 && (
        <p className="text-slate-400 text-center py-10">
          No projects found.
        </p>
      )}
    </div>
  )
}

export default Projects
