import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Circle, Paperclip, Plus } from 'lucide-react'
import { useApp } from '../store/AppContext'
import { PROJECT_STATUSES } from '../store/demoData'
import { Card, Badge, Button, Avatar, InputField } from '../components/ui'
import { formatINR, formatDate, generateId } from '../utils/formatters'

export function ProjectDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { projects, clients, team, tasks, updateItem } = useApp()
  const [milestoneTitle, setMilestoneTitle] = useState('')
  const [milestoneDate, setMilestoneDate] = useState('')

  const project = projects.find((p) => p.id === id)
  if (!project) {
    return (
      <Card className="p-8 text-center">
        <p className="text-sm text-[var(--text-secondary)]">Project not found.</p>
        <Button className="mt-4" onClick={() => navigate('/projects')}>
          Back to Projects
        </Button>
      </Card>
    )
  }

  const client = clients.find((c) => c.id === project.clientId)
  const members = team.filter((m) => (project.teamIds || []).includes(m.id))
  const projectTasks = tasks.filter((t) => t.projectId === project.id)

  const toggleMilestone = (msId) => {
    const updated = (project.milestones || []).map((m) =>
      m.id === msId ? { ...m, completed: !m.completed } : m
    )
    const done = updated.filter((m) => m.completed).length
    const progress = updated.length ? Math.round((done / updated.length) * 100) : project.progress
    updateItem('projects', project.id, { milestones: updated, progress }, 'Milestone')
  }

  const handleAddMilestone = (e) => {
    e.preventDefault()
    if (!milestoneTitle.trim()) return
    const next = [
      ...(project.milestones || []),
      {
        id: generateId('ms'),
        title: milestoneTitle.trim(),
        dueDate: milestoneDate || project.deadline,
        completed: false,
      },
    ]
    updateItem('projects', project.id, { milestones: next }, 'Milestone')
    setMilestoneTitle('')
    setMilestoneDate('')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button variant="secondary" size="sm" onClick={() => navigate('/projects')}>
            <ArrowLeft className="w-4 h-4" /> Back
          </Button>
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-xl font-bold text-[var(--text-primary)]">{project.name}</h2>
              <Badge tone={project.status}>{project.status}</Badge>
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              {client?.company} • {project.category} • Due {formatDate(project.deadline)}
            </p>
          </div>
        </div>

        <select
          value={project.status}
          onChange={(e) => updateItem('projects', project.id, { status: e.target.value }, 'Status')}
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-primary)]"
        >
          {PROJECT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Summary */}
        <Card className="p-5 space-y-5">
          <div>
            <p className="text-xs text-[var(--text-muted)]">Budget & Payments</p>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-2xl font-bold text-amber-400 font-display">
                {formatINR(project.budget)}
              </span>
              <span className="text-xs text-emerald-400 font-semibold">
                {formatINR(project.paidAmount)} paid
              </span>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-[var(--text-muted)]">Overall Progress</span>
              <span className="font-semibold text-[var(--text-primary)]">{project.progress}%</span>
            </div>
            <div className="h-2 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
              <div className="h-full bg-amber-400" style={{ width: `${project.progress}%` }} />
            </div>
          </div>

          <div className="pt-4 border-t border-[var(--border-subtle)]">
            <p className="text-xs font-semibold text-[var(--text-primary)] mb-2">Scope</p>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              {project.description || 'No description provided.'}
            </p>
          </div>

          <div className="pt-4 border-t border-[var(--border-subtle)]">
            <p className="text-xs font-semibold text-[var(--text-primary)] mb-2.5">
              Assigned Team ({members.length})
            </p>
            <div className="space-y-2">
              {members.map((m) => (
                <div key={m.id} className="flex items-center gap-2.5 text-xs">
                  <Avatar name={m.name} size="sm" />
                  <div>
                    <p className="font-medium text-[var(--text-primary)]">{m.name}</p>
                    <p className="text-[11px] text-[var(--text-muted)]">{m.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-[var(--border-subtle)]">
            <p className="text-xs font-semibold text-[var(--text-primary)] mb-2">
              File Attachments
            </p>
            {(project.attachments || []).length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">No files attached.</p>
            ) : (
              <div className="space-y-2">
                {project.attachments.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between p-2 rounded-xl bg-[var(--bg-elevated)] text-xs"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <Paperclip className="w-3.5 h-3.5 text-amber-400" />
                      {a.name}
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)]">{a.size}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>

        {/* Right: Milestones + Tasks + Activity */}
        <div className="lg:col-span-2 space-y-5">
          <Card className="p-5 space-y-4">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Milestones ({(project.milestones || []).length})
            </h3>
            <div className="space-y-2">
              {(project.milestones || []).map((ms) => (
                <button
                  key={ms.id}
                  onClick={() => toggleMilestone(ms.id)}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-amber-400/40 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    {ms.completed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                    )}
                    <span
                      className={`text-xs font-medium ${
                        ms.completed
                          ? 'line-through text-[var(--text-muted)]'
                          : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {ms.title}
                    </span>
                  </div>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    {formatDate(ms.dueDate)}
                  </span>
                </button>
              ))}
            </div>

            <form onSubmit={handleAddMilestone} className="flex flex-col sm:flex-row gap-2 pt-2">
              <InputField
                className="flex-1"
                placeholder="Add milestone..."
                value={milestoneTitle}
                onChange={(e) => setMilestoneTitle(e.target.value)}
              />
              <InputField
                type="date"
                value={milestoneDate}
                onChange={(e) => setMilestoneDate(e.target.value)}
              />
              <Button type="submit" size="sm">
                <Plus className="w-3.5 h-3.5" /> Add
              </Button>
            </form>
          </Card>

          <Card className="p-5">
            <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-3">
              Linked Tasks ({projectTasks.length})
            </h3>
            <div className="space-y-2">
              {projectTasks.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-elevated)] text-xs"
                >
                  <div>
                    <p className="font-medium text-[var(--text-primary)]">{t.title}</p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Due {formatDate(t.dueDate)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={t.priority}>{t.priority}</Badge>
                    <Badge tone={t.status}>{t.status}</Badge>
                  </div>
                </div>
              ))}
              {projectTasks.length === 0 && (
                <p className="text-xs text-[var(--text-muted)]">No tasks linked yet.</p>
              )}
            </div>
          </Card>

          <Card className="p-5">
            <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-3">
              Project Activity Timeline
            </h3>
            <div className="space-y-3">
              {(project.activity || []).map((a) => (
                <div key={a.id} className="flex items-start gap-3 text-xs">
                  <span className="w-2 h-2 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                  <div>
                    <p className="text-[var(--text-primary)]">{a.text}</p>
                    <p className="text-[11px] text-[var(--text-muted)]">{formatDate(a.date)}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
