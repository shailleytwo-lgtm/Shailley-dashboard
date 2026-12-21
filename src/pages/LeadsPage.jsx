import { useMemo, useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  Plus,
  Search,
  LayoutGrid,
  List,
  Edit2,
  Trash2,
  Eye,
  ArrowUpDown,
} from 'lucide-react'
import { useApp } from '../store/AppContext'
import { LEAD_SOURCES, LEAD_STATUSES } from '../store/demoData'
import { formatINR, formatDate } from '../utils/formatters'
import { Card, Button, Badge, Avatar, ConfirmDialog, EmptyState } from '../components/ui'
import { LeadFormModal } from '../features/leads/LeadFormModal'
import { LeadKanban } from '../features/leads/LeadKanban'

export function LeadsPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { leads, team, globalSearch, updateItem, deleteItem, permissions } = useApp()

  const [view, setView] = useState('table')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [sourceFilter, setSourceFilter] = useState('All')
  const [sortBy, setSortBy] = useState('createdAt')
  const [sortDir, setSortDir] = useState('desc')
  const [page, setPage] = useState(1)
  const pageSize = 6

  const [modalOpen, setModalOpen] = useState(false)
  const [editingLead, setEditingLead] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setEditingLead(null)
      setModalOpen(true)
      setSearchParams({})
    }
  }, [searchParams, setSearchParams])

  const filtered = useMemo(() => {
    const q = (search || globalSearch).toLowerCase()
    return leads
      .filter((l) => {
        const matchesSearch =
          !q ||
          l.name.toLowerCase().includes(q) ||
          l.company.toLowerCase().includes(q) ||
          l.email.toLowerCase().includes(q)
        const matchesStatus = statusFilter === 'All' || l.status === statusFilter
        const matchesSource = sourceFilter === 'All' || l.source === sourceFilter
        return matchesSearch && matchesStatus && matchesSource
      })
      .sort((a, b) => {
        const factor = sortDir === 'asc' ? 1 : -1
        if (sortBy === 'value') return (a.value - b.value) * factor
        return String(a[sortBy] || '').localeCompare(String(b[sortBy] || '')) * factor
      })
  }, [leads, search, globalSearch, statusFilter, sourceFilter, sortBy, sortDir])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize)

  const toggleSort = (col) => {
    if (sortBy === col) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortBy(col)
      setSortDir('desc')
    }
  }

  return (
    <div className="space-y-5">
      {/* Header Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[var(--text-primary)]">Leads Pipeline (CRM)</h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            {filtered.length} prospects • Total pipeline{' '}
            <span className="text-amber-400 font-semibold">
              {formatINR(filtered.reduce((s, l) => s + (Number(l.value) || 0), 0))}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
            <button
              onClick={() => setView('table')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                view === 'table'
                  ? 'bg-amber-400 text-zinc-950 font-semibold'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              Table
            </button>
            <button
              onClick={() => setView('kanban')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                view === 'kanban'
                  ? 'bg-amber-400 text-zinc-950 font-semibold'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Kanban
            </button>
          </div>

          <Button
            onClick={() => {
              setEditingLead(null)
              setModalOpen(true)
            }}
          >
            <Plus className="w-4 h-4" />
            Add Lead
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="p-4 flex flex-col sm:flex-row gap-3">
        <div className="flex-1 flex items-center gap-2 px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          <Search className="w-4 h-4 text-[var(--text-muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            placeholder="Search by contact, company, or email..."
            className="w-full bg-transparent text-xs text-[var(--text-primary)] focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value)
            setPage(1)
          }}
          className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs text-[var(--text-primary)]"
        >
          <option value="All">All Statuses</option>
          {LEAD_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          value={sourceFilter}
          onChange={(e) => {
            setSourceFilter(e.target.value)
            setPage(1)
          }}
          className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs text-[var(--text-primary)]"
        >
          <option value="All">All Sources</option>
          {LEAD_SOURCES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </Card>

      {/* Content */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching leads found"
          description="Try adjusting your search or filter criteria, or add a new prospect."
          action={
            <Button
              onClick={() => {
                setEditingLead(null)
                setModalOpen(true)
              }}
            >
              Add Lead
            </Button>
          }
        />
      ) : view === 'kanban' ? (
        <LeadKanban
          leads={filtered}
          onStatusChange={(id, status) => updateItem('leads', id, { status }, 'Lead stage')}
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[11px] uppercase tracking-wider text-[var(--text-muted)] bg-[var(--bg-elevated)]/60">
                  <th className="py-3.5 px-4 font-semibold">
                    <button
                      onClick={() => toggleSort('name')}
                      className="inline-flex items-center gap-1 cursor-pointer hover:text-[var(--text-primary)]"
                    >
                      Lead / Company <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3.5 px-4 font-semibold">Service</th>
                  <th className="py-3.5 px-4 font-semibold">Source</th>
                  <th className="py-3.5 px-4 font-semibold">
                    <button
                      onClick={() => toggleSort('value')}
                      className="inline-flex items-center gap-1 cursor-pointer hover:text-[var(--text-primary)]"
                    >
                      Value <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                  <th className="py-3.5 px-4 font-semibold">Follow-Up</th>
                  <th className="py-3.5 px-4 font-semibold">Owner</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
                {paginated.map((lead) => {
                  const owner = team.find((m) => m.id === lead.assignedTo)
                  return (
                    <tr
                      key={lead.id}
                      className="hover:bg-[var(--bg-hover)]/50 transition-colors"
                    >
                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => navigate(`/leads/${lead.id}`)}
                          className="text-left group cursor-pointer"
                        >
                          <p className="font-semibold text-[var(--text-primary)] group-hover:text-amber-400">
                            {lead.name}
                          </p>
                          <p className="text-[11px] text-[var(--text-muted)]">{lead.company}</p>
                        </button>
                      </td>
                      <td className="py-3.5 px-4 text-[var(--text-secondary)]">
                        {lead.serviceInterest}
                      </td>
                      <td className="py-3.5 px-4 text-[var(--text-secondary)]">{lead.source}</td>
                      <td className="py-3.5 px-4 font-semibold text-amber-400">
                        {formatINR(lead.value)}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge tone={lead.status}>{lead.status}</Badge>
                      </td>
                      <td className="py-3.5 px-4 text-[var(--text-secondary)]">
                        {formatDate(lead.followUpDate)}
                      </td>
                      <td className="py-3.5 px-4">
                        {owner && (
                          <div className="flex items-center gap-2">
                            <Avatar name={owner.name} size="sm" />
                            <span className="text-[var(--text-secondary)] hidden xl:inline">
                              {owner.name.split(' ')[0]}
                            </span>
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => navigate(`/leads/${lead.id}`)}
                            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-amber-400 hover:bg-[var(--bg-elevated)] cursor-pointer"
                            title="View Details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              setEditingLead(lead)
                              setModalOpen(true)
                            }}
                            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
                            title="Edit"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          {permissions.canDeleteRecords && (
                            <button
                              onClick={() => setDeleteTarget(lead)}
                              className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                              title="Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-4 py-3 border-t border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
            <span>
              Page {page} of {totalPages}
            </span>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={page === totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </Card>
      )}

      <LeadFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        initialData={editingLead}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteItem('leads', deleteTarget.id, 'Lead')}
        title="Delete Lead"
        message={`Are you sure you want to remove "${deleteTarget?.name}" (${deleteTarget?.company}) from your pipeline?`}
      />
    </div>
  )
}
