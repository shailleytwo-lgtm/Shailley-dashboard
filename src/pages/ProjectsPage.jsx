import { useMemo, useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Plus, Search, Calendar, Edit2, Trash2, ArrowUpRight, FolderKanban } from 'lucide-react'
import { useApp } from '../store/AppContext'
import { PROJECT_CATEGORIES, PROJECT_STATUSES } from '../store/demoData'
import { Card, Button, Badge, Avatar, ConfirmDialog, EmptyState } from '../components/ui'
import { formatINR, formatShortDate } from '../utils/formatters'
import { ProjectFormModal } from '../features/projects/ProjectFormModal'

export function ProjectsPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { projects, clients, team, globalSearch, deleteItem, permissions } = useApp()

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [categoryFilter, setCategoryFilter] = useState('All')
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
    return projects.filter((p) => {
      const clientName = clients.find((c) => c.id === p.clientId)?.company || ''
      const matchesSearch =
        !q || p.name.toLowerCase().includes(q) || clientName.toLowerCase().includes(q)
      const matchesStatus = statusFilter === 'All' || p.status === statusFilter
      const matchesCat = categoryFilter === 'All' || p.category === categoryFilter
      return matchesSearch && matchesStatus && matchesCat
    })
  }, [projects, clients, search, globalSearch, statusFilter, categoryFilter])

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[var(--text-primary)]">Projects & Delivery</h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            {filtered.length} projects • Total value{' '}
            <span className="text-amber-400 font-semibold">
              {formatINR(filtered.reduce((s, p) => s + (Number(p.budget) || 0), 0))}
            </span>
          </p>
        </div>
        {permissions.canManageProjects && (
          <Button
            onClick={() => {
              setEditing(null)
              setModalOpen(true)
            }}
          >
            <Plus className="w-4 h-4" />
            New Project
          </Button>
        )}
      </div>

      <Card className="p-4 flex flex-col md:flex-row gap-3">
        <div className="flex-1 flex items-center gap-2 px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          <Search className="w-4 h-4 text-[var(--text-muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects or clients..."
            className="w-full bg-transparent text-xs text-[var(--text-primary)] focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs text-[var(--text-primary)]"
        >
          <option value="All">All Statuses</option>
          {PROJECT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs text-[var(--text-primary)]"
        >
          <option value="All">All Categories</option>
          {PROJECT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects match your filters"
          description="Create a new project or reset filters to see active studio engagements."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((project) => {
            const client = clients.find((c) => c.id === project.clientId)
            const members = team.filter((m) => (project.teamIds || []).includes(m.id))
            return (
              <Card
                key={project.id}
                glow
                className="p-5 flex flex-col justify-between hover:border-amber-400/40 transition-all"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[11px] font-semibold text-amber-400 uppercase tracking-wider">
                      {project.category}
                    </span>
                    <Badge tone={project.status}>{project.status}</Badge>
                  </div>

                  <button
                    onClick={() => navigate(`/projects/${project.id}`)}
                    className="mt-2 text-left block group cursor-pointer"
                  >
                    <h3 className="text-base font-bold text-[var(--text-primary)] group-hover:text-amber-400 transition-colors">
                      {project.name}
                    </h3>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      {client?.company || 'Internal Studio'}
                    </p>
                  </button>

                  {/* Progress */}
                  <div className="mt-4 space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-[var(--text-muted)]">Completion</span>
                      <span className="font-semibold text-[var(--text-primary)]">
                        {project.progress}%
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-amber-400"
                        style={{ width: `${project.progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Budget */}
                  <div className="mt-4 grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-[var(--bg-elevated)] text-xs">
                    <div>
                      <p className="text-[10px] text-[var(--text-muted)]">Budget</p>
                      <p className="font-bold text-[var(--text-primary)]">
                        {formatINR(project.budget)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-[var(--text-muted)]">Paid</p>
                      <p className="font-bold text-emerald-400">
                        {formatINR(project.paidAmount)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between">
                  <div className="flex items-center -space-x-2">
                    {members.slice(0, 3).map((m) => (
                      <Avatar key={m.id} name={m.name} size="sm" />
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                      <Calendar className="w-3 h-3" />
                      {formatShortDate(project.deadline)}
                    </span>
                    {permissions.canManageProjects && (
                      <button
                        onClick={() => {
                          setEditing(project)
                          setModalOpen(true)
                        }}
                        className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {permissions.canDeleteRecords && (
                      <button
                        onClick={() => setDeleteTarget(project)}
                        className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      onClick={() => navigate(`/projects/${project.id}`)}
                      className="p-1.5 rounded-lg text-amber-400 hover:bg-amber-400/10 cursor-pointer"
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <ProjectFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        initialData={editing}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteItem('projects', deleteTarget.id, 'Project')}
        title="Delete Project"
        message={`Are you sure you want to delete "${deleteTarget?.name}"?`}
      />
    </div>
  )
}
