import { useMemo, useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Plus, FileDown, Edit2, Trash2, Search } from 'lucide-react'
import { useApp } from '../store/AppContext'
import { INVOICE_STATUSES } from '../store/demoData'
import { Card, Button, Badge, ConfirmDialog } from '../components/ui'
import { formatINR, formatDate } from '../utils/formatters'
import { InvoiceFormModal } from '../features/finance/InvoiceFormModal'
import { InvoicePreviewModal } from '../features/finance/InvoicePreviewModal'

export function InvoicesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { invoices, clients, deleteItem, permissions } = useApp()

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [previewInv, setPreviewInv] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setEditing(null)
      setModalOpen(true)
      setSearchParams({})
    }
  }, [searchParams, setSearchParams])

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return invoices.filter((inv) => {
      const clientName = clients.find((c) => c.id === inv.clientId)?.company || ''
      const matchesSearch =
        !q ||
        inv.invoiceNumber.toLowerCase().includes(q) ||
        clientName.toLowerCase().includes(q)
      const matchesStatus = statusFilter === 'All' || inv.status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [invoices, clients, search, statusFilter])

  const getTotal = (inv) => {
    const sub = inv.items.reduce((s, it) => s + it.qty * it.rate, 0)
    return sub * (1 + (inv.taxPercent || 0) / 100)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[var(--text-primary)]">Invoices & Billing</h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            GST-compliant INR (₹) invoices with instant PDF export
          </p>
        </div>
        <Button
          onClick={() => {
            setEditing(null)
            setModalOpen(true)
          }}
        >
          <Plus className="w-4 h-4" />
          Generate Invoice
        </Button>
      </div>

      <Card className="p-4 flex flex-col sm:flex-row gap-3">
        <div className="flex-1 flex items-center gap-2 px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          <Search className="w-4 h-4 text-[var(--text-muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search invoice # or client..."
            className="w-full bg-transparent text-xs text-[var(--text-primary)] focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs text-[var(--text-primary)]"
        >
          <option value="All">All Statuses</option>
          {INVOICE_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[11px] uppercase tracking-wider text-[var(--text-muted)] bg-[var(--bg-elevated)]/60">
                <th className="py-3.5 px-4">Invoice #</th>
                <th className="py-3.5 px-4">Client</th>
                <th className="py-3.5 px-4">Issue Date</th>
                <th className="py-3.5 px-4">Due Date</th>
                <th className="py-3.5 px-4">Total (incl. GST)</th>
                <th className="py-3.5 px-4">Paid</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
              {filtered.map((inv) => {
                const client = clients.find((c) => c.id === inv.clientId)
                const total = getTotal(inv)
                return (
                  <tr key={inv.id} className="hover:bg-[var(--bg-hover)]/40">
                    <td className="py-3.5 px-4 font-semibold text-[var(--text-primary)]">
                      {inv.invoiceNumber}
                    </td>
                    <td className="py-3.5 px-4 text-[var(--text-secondary)]">
                      {client?.company || '—'}
                    </td>
                    <td className="py-3.5 px-4 text-[var(--text-muted)]">
                      {formatDate(inv.issueDate)}
                    </td>
                    <td className="py-3.5 px-4 text-[var(--text-muted)]">
                      {formatDate(inv.dueDate)}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-amber-400">{formatINR(total)}</td>
                    <td className="py-3.5 px-4 text-emerald-400 font-semibold">
                      {formatINR(inv.paidAmount)}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge tone={inv.status}>{inv.status}</Badge>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex justify-end gap-1.5">
                        <button
                          onClick={() => setPreviewInv(inv)}
                          className="p-1.5 rounded-lg text-amber-400 hover:bg-amber-400/10 cursor-pointer"
                          title="Preview & Download PDF"
                        >
                          <FileDown className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setEditing(inv)
                            setModalOpen(true)
                          }}
                          className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        {permissions.canDeleteRecords && (
                          <button
                            onClick={() => setDeleteTarget(inv)}
                            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-rose-400 cursor-pointer"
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
      </Card>

      <InvoiceFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        initialData={editing}
      />

      <InvoicePreviewModal invoice={previewInv} onClose={() => setPreviewInv(null)} />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteItem('invoices', deleteTarget.id, 'Invoice')}
        title="Delete Invoice"
        message={`Delete invoice ${deleteTarget?.invoiceNumber}?`}
      />
    </div>
  )
}
