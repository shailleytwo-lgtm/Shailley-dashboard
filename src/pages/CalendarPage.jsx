import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Calendar as CalIcon, FolderKanban, CheckSquare, Target } from 'lucide-react'
import { useApp } from '../store/AppContext'
import { Card, Badge } from '../components/ui'
import { formatDate } from '../utils/formatters'

export function CalendarPage() {
  const navigate = useNavigate()
  const { projects, tasks, leads } = useApp()

  const events = useMemo(() => {
    const pEvents = projects.map((p) => ({
      id: `p_${p.id}`,
      date: p.deadline,
      title: `Project Deadline: ${p.name}`,
      type: 'Project',
      status: p.status,
      to: `/projects/${p.id}`,
    }))
    const tEvents = tasks.map((t) => ({
      id: `t_${t.id}`,
      date: t.dueDate,
      title: `Task Due: ${t.title}`,
      type: 'Task',
      status: t.priority,
      to: '/tasks',
    }))
    const lEvents = leads.map((l) => ({
      id: `l_${l.id}`,
      date: l.followUpDate,
      title: `Lead Follow-up: ${l.company}`,
      type: 'Lead',
      status: l.status,
      to: `/leads/${l.id}`,
    }))
    return [...pEvents, ...tEvents, ...lEvents]
      .filter((e) => e.date)
      .sort((a, b) => new Date(a.date) - new Date(b.date))
  }, [projects, tasks, leads])

  const iconMap = {
    Project: FolderKanban,
    Task: CheckSquare,
    Lead: Target,
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-[var(--text-primary)]">Studio Calendar</h2>
        <p className="text-xs text-[var(--text-muted)] mt-0.5">
          Unified schedule of project deadlines, sprint tasks, and CRM follow-ups
        </p>
      </div>

      <div className="space-y-3">
        {events.map((ev) => {
          const Icon = iconMap[ev.type] || CalIcon
          return (
            <Card
              key={ev.id}
              onClick={() => navigate(ev.to)}
              className="p-4 flex items-center justify-between gap-4 hover:border-amber-400/40 cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="p-2.5 rounded-xl bg-amber-400/12 text-amber-400 shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                    {ev.title}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                    {formatDate(ev.date)} • {ev.type}
                  </p>
                </div>
              </div>
              <Badge tone={ev.status}>{ev.status}</Badge>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
