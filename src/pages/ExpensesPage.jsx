import { useMemo, useState } from 'react'
import { Plus, Edit2, Trash2, Search } from 'lucide-react'
import { useApp } from '../store/AppContext'
import { EXPENSE_CATEGORIES } from '../store/demoData'
import { Card, Button, Badge, ConfirmDialog } from '../components/ui'
import { formatINR, formatDate } from '../utils/formatters'
import { ExpenseFormModal } from '../features/finance/ExpenseFormModal'

export function ExpensesPage() {
  const { expenses, deleteItem, permissions } = useApp()
  const [search, setSearch] = useState('')
  const [catFilter, setCatFilter] = useState('All')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return expenses.filter((e) => {
      const matchesSearch =
        !q || e.title.toLowerCase().includes(q) || (e.vendor || '').toLowerCase().includes(q)
      const matchesCat = catFilter === 'All' || e.category === catFilter
      return matchesSearch && matchesCat
    })
  }, [expenses, search, catFilter])

  const totalAmount = filtered.reduce((s, e) => s + (Number(e.amount) || 0), 0)

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[var(--text-primary)]">Studio Expenses</h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Total filtered spend:{' '}
            <span className="text-amber-400 font-semibold">{formatINR(totalAmount)}</span>
          </p>
        </div>
        <Button
          onClick={() => {
            setEditing(null)
            setModalOpen(true)
          }}
        >
          <Plus className="w-4 h-4" />
          Record Expense
        </Button>
      </div>

      <Card className="p-4 flex flex-col sm:flex-row gap-3">
        <div className="flex-1 flex items-center gap-2 px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          <Search className="w-4 h-4 text-[var(--text-muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search expense or vendor..."
            className="w-full bg-transparent text-xs text-[var(--text-primary)] focus:outline-none"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs text-[var(--text-primary)]"
        >
          <option value="All">All Categories</option>
          {EXPENSE_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[11px] uppercase tracking-wider text-[var(--text-muted)] bg-[var(--bg-elevated)]/60">
                <th className="py-3.5 px-4">Title</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Vendor</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4">Amount</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
              {filtered.map((exp) => (
                <tr key={exp.id} className="hover:bg-[var(--bg-hover)]/40">
                  <td className="py-3.5 px-4 font-semibold text-[var(--text-primary)]">
                    {exp.title}
                  </td>
                  <td className="py-3.5 px-4 text-[var(--text-secondary)]">{exp.category}</td>
                  <td className="py-3.5 px-4 text-[var(--text-muted)]">{exp.vendor || '—'}</td>
                  <td className="py-3.5 px-4 text-[var(--text-muted)]">{formatDate(exp.date)}</td>
                  <td className="py-3.5 px-4 font-bold text-amber-400">
                    {formatINR(exp.amount)}
                  </td>
                  <td className="py-3.5 px-4">
                    <Badge tone="Paid">{exp.status}</Badge>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => {
                        setEditing(exp)
                        setModalOpen(true)
                      }}
                      className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    {permissions.canDeleteRecords && (
                      <button
                        onClick={() => setDeleteTarget(exp)}
                        className="p-1.5 text-[var(--text-muted)] hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <ExpenseFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        initialData={editing}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteItem('expenses', deleteTarget.id, 'Expense')}
        title="Delete Expense"
        message={`Remove "${deleteTarget?.title}"?`}
      />
    </div>
  )
}
