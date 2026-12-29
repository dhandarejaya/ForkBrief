
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  Settings as SettingsIcon,
  Bell,
  ShieldCheck,
  Save,
} from 'lucide-react'

function Settings() {
  const [notifications, setNotifications] = useState(true)
  const [emailUpdates, setEmailUpdates] = useState(false)
  const [autoSave, setAutoSave] = useState(true)
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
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
        <div className="flex items-center gap-3 mb-3">
          <SettingsIcon className="text-cyan-400" size={30} />
          <h1 className="text-3xl font-bold">Settings</h1>
        </div>
        <p className="text-slate-400">
          Customize your ForkReady experience.
        </p>
      </div>

      <div className="max-w-2xl space-y-6">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <Bell className="text-cyan-400" size={22} />
            <h2 className="text-xl font-semibold">Notifications</h2>
          </div>

          <div className="space-y-6">
            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <div>
                <p className="font-medium">App Notifications</p>
                <p className="text-sm text-slate-400">
                  Receive notifications inside the application.
                </p>
              </div>
              <input
                type="checkbox"
                checked={notifications}
                onChange={(e) => {
                  setNotifications(e.target.checked)
                  setSaved(false)
                }}
                className="w-5 h-5 accent-cyan-500"
              />
            </label>

            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <div>
                <p className="font-medium">Email Updates</p>
                <p className="text-sm text-slate-400">
                  Receive project updates through email.
                </p>
              </div>
              <input
                type="checkbox"
                checked={emailUpdates}
                onChange={(e) => {
                  setEmailUpdates(e.target.checked)
                  setSaved(false)
                }}
                className="w-5 h-5 accent-cyan-500"
              />
            </label>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <ShieldCheck className="text-cyan-400" size={22} />
            <h2 className="text-xl font-semibold">Workspace Preferences</h2>
          </div>

          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="font-medium">Auto Save</p>
              <p className="text-sm text-slate-400">
                Enable automatic saving of your work.
              </p>
            </div>
            <input
              type="checkbox"
              checked={autoSave}
              onChange={(e) => {
                setAutoSave(e.target.checked)
                setSaved(false)
              }}
              className="w-5 h-5 accent-cyan-500"
            />
          </label>
        </div>

        <button
          onClick={handleSave}
          className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold px-6 py-3 rounded-xl"
        >
          <Save size={18} /> Save Settings
        </button>

        {saved && (
          <p className="text-green-400 text-sm">
            Settings saved for this session.
          </p>
        )}
      </div>
    </div>
  )
}

export default Settings
