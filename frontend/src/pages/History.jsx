
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  History as HistoryIcon,
  FileText,
  CheckCircle,
  Clock,
  Search,
} from 'lucide-react'

const historyItems = [
  {
    id: 1,
    title: 'E-commerce Website Analysis',
    date: 'Today',
    time: '10:30 AM',
    status: 'Completed',
  },
  {
    id: 2,
    title: 'College Event Management',
    date: 'Yesterday',
    time: '04:15 PM',
    status: 'Completed',
  },
  {
    id: 3,
    title: 'Food Delivery Application',
    date: '2 days ago',
    time: '11:00 AM',
    status: 'Completed',
  },
]

function History() {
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
          <HistoryIcon className="text-cyan-400" size={30} />
          <h1 className="text-3xl font-bold">Analysis History</h1>
        </div>
        <p className="text-slate-400">
          View your previous project analysis activities.
        </p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <h2 className="text-xl font-semibold mb-6">Recent Activity</h2>

        <div className="space-y-5">
          {historyItems.map((item) => (
            <div
              key={item.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5 last:border-0 last:pb-0"
            >
              <div className="flex items-start gap-4">
                <div className="bg-cyan-500/10 text-cyan-400 p-3 rounded-xl">
                  <FileText size={22} />
                </div>

                <div>
                  <h3 className="font-semibold">{item.title}</h3>
                  <p className="text-sm text-slate-400 mt-1">
                    {item.date} · {item.time}
                  </p>
                </div>
              </div>

              <span className="flex items-center gap-2 text-sm text-green-400">
                <CheckCircle size={16} />
                {item.status}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 text-sm text-slate-500 flex items-center gap-2">
        <Clock size={16} />
        Sample history data for frontend demonstration.
      </div>
    </div>
  )
}

export default History
