import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Search, Building2, Globe, Edit2, Trash2, ArrowUpRight } from 'lucide-react'
import { useApp } from '../store/AppContext'
import { Card, Button, Badge, Avatar, ConfirmDialog, EmptyState } from '../components/ui'
import { formatINR } from '../utils/formatters'
import { ClientFormModal } from '../features/clients/ClientFormModal'

export function ClientsPage() {
  const navigate = useNavigate()
  const { clients, projects, invoices, globalSearch, deleteItem, permissions } = useApp()
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const filtered = useMemo(() => {
    const q = (search || globalSearch).toLowerCase()
    return clients.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q) ||
        (c.industry || '').toLowerCase().includes(q)
    )
  }, [clients, search, globalSearch])

  const getClientStats = (clientId) => {
    const clientProjects = projects.filter((p) => p.clientId === clientId)
    const revenue = invoices
      .filter((inv) => inv.clientId === clientId)
      .reduce((s, inv) => s + (Number(inv.paidAmount) || 0), 0)
    return { projectCount: clientProjects.length, revenue }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[var(--text-primary)]">Client Directory</h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            {clients.length} studio accounts & retainers
          </p>
        </div>
        <Button
          onClick={() => {
            setEditing(null)
            setModalOpen(true)
          }}
        >
          <Plus className="w-4 h-4" />
          Add Client
        </Button>
      </div>

      <Card className="p-4">
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          <Search className="w-4 h-4 text-[var(--text-muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search clients by company, contact, or industry..."
            className="w-full bg-transparent text-xs text-[var(--text-primary)] focus:outline-none"
          />
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No clients found"
          description="Add a client account or convert a qualified lead from the CRM."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((client) => {
            const stats = getClientStats(client.id)
            return (
              <Card
                key={client.id}
                glow
                className="p-5 flex flex-col justify-between hover:border-amber-400/40 transition-all"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar name={client.company} size="lg" />
                      <div className="min-w-0">
                        <button
                          onClick={() => navigate(`/clients/${client.id}`)}
                          className="text-sm font-bold text-[var(--text-primary)] hover:text-amber-400 truncate block text-left cursor-pointer"
                        >
                          {client.company}
                        </button>
                        <p className="text-xs text-[var(--text-muted)] truncate">{client.name}</p>
                      </div>
                    </div>
                    <Badge tone={client.status}>{client.status}</Badge>
                  </div>

                  <div className="mt-4 space-y-1.5 text-xs text-[var(--text-secondary)]">
                    <p>{client.industry || 'Digital Partner'} • {client.location || 'India'}</p>
                    {client.website && (
                      <p className="inline-flex items-center gap-1.5 text-amber-400">
                        <Globe className="w-3.5 h-3.5" />
                        {client.website.replace(/^https?:\/\//, '')}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between">
                  <div className="flex gap-5 text-xs">
                    <div>
                      <p className="text-[11px] text-[var(--text-muted)]">Projects</p>
                      <p className="font-bold text-[var(--text-primary)]">{stats.projectCount}</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[var(--text-muted)]">Total Paid</p>
                      <p className="font-bold text-amber-400">{formatINR(stats.revenue, true)}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        setEditing(client)
                        setModalOpen(true)
                      }}
                      className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    {permissions.canDeleteRecords && (
                      <button
                        onClick={() => setDeleteTarget(client)}
                        className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      onClick={() => navigate(`/clients/${client.id}`)}
                      className="p-1.5 rounded-lg text-amber-400 hover:bg-amber-400/10 cursor-pointer"
                      title="Open Profile"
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

      <ClientFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        initialData={editing}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteItem('clients', deleteTarget.id, 'Client')}
        title="Delete Client"
        message={`Remove "${deleteTarget?.company}" from your client directory?`}
      />
    </div>
  )
}
