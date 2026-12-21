import { useState } from 'react'
import { Plus, Edit2, Trash2, ShieldCheck, Mail } from 'lucide-react'
import { useApp } from '../store/AppContext'
import { Card, Button, Badge, Avatar, ConfirmDialog } from '../components/ui'
import { TeamFormModal } from '../features/team/TeamFormModal'
import { formatINR } from '../utils/formatters'

export function TeamPage() {
  const { team, projects, tasks, permissions, deleteItem, currentUser } = useApp()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[var(--text-primary)]">Team & Workload</h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            {team.length} studio members • Signed in as{' '}
            <span className="text-amber-400 font-semibold">{currentUser?.role}</span>
          </p>
        </div>

        {permissions.canManageTeam ? (
          <Button
            onClick={() => {
              setEditing(null)
              setModalOpen(true)
            }}
          >
            <Plus className="w-4 h-4" />
            Add Employee
          </Button>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            Read-only view ({currentUser?.role})
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {team.map((member) => {
          const assignedProjects = projects.filter((p) => (p.teamIds || []).includes(member.id))
          const openTasks = tasks.filter(
            (t) => t.assigneeId === member.id && t.status !== 'Done'
          )

          return (
            <Card key={member.id} glow className="p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={member.name} size="lg" />
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-[var(--text-primary)] truncate">
                        {member.name}
                      </h3>
                      <p className="text-xs text-amber-400 font-medium">{member.role}</p>
                      <p className="text-[11px] text-[var(--text-muted)] truncate">
                        {member.department}
                      </p>
                    </div>
                  </div>
                  <Badge tone={member.status}>{member.status}</Badge>
                </div>

                <div className="mt-4 flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <Mail className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                  <span className="truncate">{member.email}</span>
                </div>

                {/* Workload */}
                <div className="mt-4 space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-[var(--text-muted)]">Current Workload</span>
                    <span className="font-semibold text-[var(--text-primary)]">
                      {member.capacity}%
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        member.capacity > 85 ? 'bg-amber-400' : 'bg-emerald-400'
                      }`}
                      style={{ width: `${member.capacity}%` }}
                    />
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {(member.skills || []).map((sk) => (
                    <span
                      key={sk}
                      className="px-2 py-0.5 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[11px] text-[var(--text-secondary)]"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
                <div className="flex gap-4">
                  <div>
                    <p className="text-[10px] text-[var(--text-muted)]">Projects</p>
                    <p className="font-bold text-[var(--text-primary)]">
                      {assignedProjects.length}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[var(--text-muted)]">Open Tasks</p>
                    <p className="font-bold text-amber-400">{openTasks.length}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[var(--text-muted)]">Rate/hr</p>
                    <p className="font-bold text-[var(--text-primary)]">
                      {formatINR(member.hourlyRate)}
                    </p>
                  </div>
                </div>

                {permissions.canManageTeam && (
                  <div className="flex gap-1">
                    <button
                      onClick={() => {
                        setEditing(member)
                        setModalOpen(true)
                      }}
                      className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    {permissions.canDeleteRecords && member.id !== currentUser?.id && (
                      <button
                        onClick={() => setDeleteTarget(member)}
                        className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </Card>
          )
        })}
      </div>

      <TeamFormModal open={modalOpen} onClose={() => setModalOpen(false)} initialData={editing} />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteItem('team', deleteTarget.id, 'Team member')}
        title="Remove Team Member"
        message={`Remove ${deleteTarget?.name} from Shailley Studio?`}
      />
    </div>
  )
}
