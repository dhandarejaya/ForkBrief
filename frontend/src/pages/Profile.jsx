
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  User,
  Mail,
  Save,
  BriefcaseBusiness,
} from 'lucide-react'

function Profile() {
  const [name, setName] = useState('Guest User')
  const [email, setEmail] = useState('guest@example.com')
  const [role, setRole] = useState('Student')
  const [saved, setSaved] = useState(false)

  const handleSave = (e) => {
    e.preventDefault()
    setSaved(true)
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 md:p-10">
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-2 text-cyan-400 mb-8 hover:text-cyan-300"
      >
        <ArrowLeft size={18} /> Back to Dashboard
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-bold">My Profile</h1>
        <p className="text-slate-400 mt-2">
          Manage your personal information.
        </p>
      </div>

      <div className="max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-16 h-16 rounded-full bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
            <User size={32} />
          </div>

          <div>
            <h2 className="text-xl font-semibold">{name}</h2>
            <p className="text-sm text-slate-400">{role}</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          <div>
            <label className="block text-sm text-slate-300 mb-2">
              Full Name
            </label>
            <div className="relative">
              <User className="absolute left-4 top-3.5 text-slate-500" size={18} />
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  setSaved(false)
                }}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl py-3 pl-11 pr-4 outline-none focus:border-cyan-400"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-2">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-3.5 text-slate-500" size={18} />
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setSaved(false)
                }}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl py-3 pl-11 pr-4 outline-none focus:border-cyan-400"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-2">
              Role
            </label>
            <div className="relative">
              <BriefcaseBusiness className="absolute left-4 top-3.5 text-slate-500" size={18} />
              <input
                type="text"
                value={role}
                onChange={(e) => {
                  setRole(e.target.value)
                  setSaved(false)
                }}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl py-3 pl-11 pr-4 outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <button
            type="submit"
            className="flex items-center justify-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold px-6 py-3 rounded-xl"
          >
            <Save size={18} /> Save Changes
          </button>

          {saved && (
            <p className="text-green-400 text-sm">
              Profile changes saved for this session.
            </p>
          )}
        </form>
      </div>
    </div>
  )
}

export default Profile
