import { useMemo, useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Plus, LayoutGrid, List, Calendar as CalIcon, Edit2, Trash2, Search } from 'lucide-react'
import { useApp } from '../store/AppContext'
import { TASK_PRIORITIES, TASK_STATUSES } from '../store/demoData'
import { Card, Button, Badge, Avatar, ConfirmDialog } from '../components/ui'
import { formatShortDate } from '../utils/formatters'
import { TaskFormModal } from '../features/tasks/TaskFormModal'

export function TasksPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { tasks, projects, team, globalSearch, updateItem, deleteItem, permissions } = useApp()

  const [view, setView] = useState('kanban')
  const [search, setSearch] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setEditing(null)
      setModalOpen(true)
      setSearchParams({})
    }
  }, [searchParams, setSearchParams])

  const filtered = useMemo(() => {
    const q = (search || globalSearch).toLowerCase()
    return tasks.filter((t) => {
      const matchesSearch = !q || t.title.toLowerCase().includes(q)
      const matchesPrio = priorityFilter === 'All' || t.priority === priorityFilter
      return matchesSearch && matchesPrio
    })
  }, [tasks, search, globalSearch, priorityFilter])

  const tasksByDate = useMemo(() => {
    const grouped = {}
    filtered.forEach((t) => {
      const d = t.dueDate || 'Unscheduled'
      if (!grouped[d]) grouped[d] = []
      grouped[d].push(t)
    })
    return Object.entries(grouped).sort((a, b) => a[0].localeCompare(b[0]))
  }, [filtered])

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[var(--text-primary)]">Task Execution</h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            {filtered.length} tasks across studio sprints
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
            {[
              { id: 'kanban', label: 'Board', icon: LayoutGrid },
              { id: 'list', label: 'List', icon: List },
              { id: 'calendar', label: 'Schedule', icon: CalIcon },
            ].map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setView(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                    view === tab.id
                      ? 'bg-amber-400 text-zinc-950 font-semibold'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              )
            })}
          </div>

          <Button
            onClick={() => {
              setEditing(null)
              setModalOpen(true)
            }}
          >
            <Plus className="w-4 h-4" />
            New Task
          </Button>
        </div>
      </div>

      <Card className="p-4 flex flex-col sm:flex-row gap-3">
        <div className="flex-1 flex items-center gap-2 px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          <Search className="w-4 h-4 text-[var(--text-muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks..."
            className="w-full bg-transparent text-xs text-[var(--text-primary)] focus:outline-none"
          />
        </div>
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs text-[var(--text-primary)]"
        >
          <option value="All">All Priorities</option>
          {TASK_PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </Card>

      {view === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {TASK_STATUSES.map((status) => {
            const colTasks = filtered.filter((t) => t.status === status)
            return (
              <Card key={status} className="p-3.5 flex flex-col">
                <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
                  <Badge tone={status}>{status}</Badge>
                  <span className="text-xs font-semibold text-[var(--text-muted)]">
                    {colTasks.length}
                  </span>
                </div>
                <div className="space-y-2.5 mt-3">
                  {colTasks.map((t) => {
                    const proj = projects.find((p) => p.id === t.projectId)
                    const member = team.find((m) => m.id === t.assigneeId)
                    return (
                      <div
                        key={t.id}
                        className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-amber-400/40 space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <Badge tone={t.priority}>{t.priority}</Badge>
                          <div className="flex gap-1">
                            <button
                              onClick={() => {
                                setEditing(t)
                                setModalOpen(true)
                              }}
                              className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                            >
                              <Edit2 className="w-3 h-3" />
                            </button>
                            {permissions.canDeleteRecords && (
                              <button
                                onClick={() => setDeleteTarget(t)}
                                className="p-1 text-[var(--text-muted)] hover:text-rose-400 cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                        <p className="text-xs font-semibold text-[var(--text-primary)]">{t.title}</p>
                        <p className="text-[11px] text-[var(--text-muted)] truncate">
                          {proj?.name || 'General'}
                        </p>
                        <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)]">
                          <div className="flex items-center gap-1.5">
                            {member && <Avatar name={member.name} size="sm" />}
                            <span className="text-[11px] text-[var(--text-muted)]">
                              {formatShortDate(t.dueDate)}
                            </span>
                          </div>
                          <select
                            value={t.status}
                            onChange={(e) =>
                              updateItem('tasks', t.id, { status: e.target.value }, 'Task status')
                            }
                            className="text-[11px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-1.5 py-0.5 text-[var(--text-secondary)] cursor-pointer"
                          >
                            {TASK_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    )
                  })}
                  {colTasks.length === 0 && (
                    <p className="text-xs text-[var(--text-muted)] text-center py-6">No tasks</p>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {view === 'list' && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[11px] uppercase tracking-wider text-[var(--text-muted)] bg-[var(--bg-elevated)]/60">
                  <th className="py-3.5 px-4">Task</th>
                  <th className="py-3.5 px-4">Project</th>
                  <th className="py-3.5 px-4">Assignee</th>
                  <th className="py-3.5 px-4">Priority</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Due Date</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
                {filtered.map((t) => {
                  const proj = projects.find((p) => p.id === t.projectId)
                  const member = team.find((m) => m.id === t.assigneeId)
                  return (
                    <tr key={t.id} className="hover:bg-[var(--bg-hover)]/40">
                      <td className="py-3 px-4 font-semibold text-[var(--text-primary)]">
                        {t.title}
                      </td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">
                        {proj?.name || '—'}
                      </td>
                      <td className="py-3 px-4">
                        {member && (
                          <div className="flex items-center gap-2">
                            <Avatar name={member.name} size="sm" />
                            <span>{member.name}</span>
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <Badge tone={t.priority}>{t.priority}</Badge>
                      </td>
                      <td className="py-3 px-4">
                        <Badge tone={t.status}>{t.status}</Badge>
                      </td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">
                        {formatShortDate(t.dueDate)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => {
                            setEditing(t)
                            setModalOpen(true)
                          }}
                          className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {view === 'calendar' && (
        <div className="space-y-4">
          {tasksByDate.map(([date, items]) => (
            <Card key={date} className="p-4">
              <p className="text-xs font-bold text-amber-400 mb-3">{formatShortDate(date)} ({date})</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {items.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs"
                  >
                    <span className="font-medium text-[var(--text-primary)]">{t.title}</span>
                    <div className="flex items-center gap-2">
                      <Badge tone={t.priority}>{t.priority}</Badge>
                      <Badge tone={t.status}>{t.status}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}

      <TaskFormModal open={modalOpen} onClose={() => setModalOpen(false)} initialData={editing} />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteItem('tasks', deleteTarget.id, 'Task')}
        title="Delete Task"
        message={`Delete task "${deleteTarget?.title}"?`}
      />
    </div>
  )
}
