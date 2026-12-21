import { Printer } from 'lucide-react'
import { Modal, Button, Badge } from '../../components/ui'
import { useApp } from '../../store/AppContext'
import { formatINR, formatDate } from '../../utils/formatters'

export function InvoicePreviewModal({ invoice, onClose }) {
  const { company, clients, projects } = useApp()
  if (!invoice) return null

  const client = clients.find((c) => c.id === invoice.clientId)
  const project = projects.find((p) => p.id === invoice.projectId)
  const subtotal = invoice.items.reduce((s, it) => s + it.qty * it.rate, 0)
  const tax = subtotal * ((invoice.taxPercent || 0) / 100)
  const total = subtotal + tax

  return (
    <Modal open={Boolean(invoice)} onClose={onClose} title={`Invoice ${invoice.invoiceNumber}`} size="lg">
      <div className="space-y-6 bg-white text-zinc-900 p-6 rounded-xl border border-zinc-200">
        <div className="flex justify-between items-start border-b border-zinc-200 pb-5">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-zinc-950 text-amber-400 flex items-center justify-center font-bold">
                S
              </div>
              <h3 className="text-lg font-bold">{company.name}</h3>
            </div>
            <p className="text-xs text-zinc-500 mt-1">{company.address}</p>
            <p className="text-xs text-zinc-500">GSTIN: {company.gstin}</p>
          </div>
          <div className="text-right">
            <p className="text-xl font-bold tracking-tight">{invoice.invoiceNumber}</p>
            <p className="text-xs text-zinc-500 mt-1">Issued: {formatDate(invoice.issueDate)}</p>
            <p className="text-xs text-zinc-500">Due: {formatDate(invoice.dueDate)}</p>
            <div className="mt-2">
              <Badge tone={invoice.status}>{invoice.status}</Badge>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-xs">
          <div>
            <p className="font-semibold text-zinc-500 uppercase text-[10px]">Billed To</p>
            <p className="font-bold text-sm mt-1">{client?.company}</p>
            <p className="text-zinc-600">{client?.name}</p>
            <p className="text-zinc-600">{client?.email}</p>
          </div>
          <div>
            <p className="font-semibold text-zinc-500 uppercase text-[10px]">Project</p>
            <p className="font-semibold mt-1">{project?.name || 'Studio Retainer'}</p>
            <p className="text-zinc-600">{project?.category}</p>
          </div>
        </div>

        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="border-y border-zinc-200 bg-zinc-50 text-left">
              <th className="py-2.5 px-3">Description</th>
              <th className="py-2.5 px-3 text-right">Qty</th>
              <th className="py-2.5 px-3 text-right">Rate</th>
              <th className="py-2.5 px-3 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200">
            {invoice.items.map((it, idx) => (
              <tr key={idx}>
                <td className="py-2.5 px-3 font-medium">{it.description}</td>
                <td className="py-2.5 px-3 text-right">{it.qty}</td>
                <td className="py-2.5 px-3 text-right">{formatINR(it.rate)}</td>
                <td className="py-2.5 px-3 text-right font-semibold">
                  {formatINR(it.qty * it.rate)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-end">
          <div className="w-64 space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-zinc-500">Subtotal</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">GST ({invoice.taxPercent}%)</span>
              <span>{formatINR(tax)}</span>
            </div>
            <div className="flex justify-between font-bold text-sm pt-2 border-t border-zinc-200">
              <span>Total</span>
              <span>{formatINR(total)}</span>
            </div>
            <div className="flex justify-between text-emerald-700 font-semibold">
              <span>Paid</span>
              <span>{formatINR(invoice.paidAmount)}</span>
            </div>
          </div>
        </div>

        {invoice.notes && (
          <p className="text-xs text-zinc-500 pt-3 border-t border-zinc-200">{invoice.notes}</p>
        )}
      </div>

      <div className="no-print flex justify-end gap-2.5 mt-4">
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
        <Button onClick={() => window.print()}>
          <Printer className="w-4 h-4" />
          Download / Print PDF
        </Button>
      </div>
    </Modal>
  )
}
