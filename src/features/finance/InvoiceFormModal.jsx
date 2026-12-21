import { useEffect } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Modal, Button, InputField, SelectField, TextareaField } from '../../components/ui'
import { useForm } from '../../hooks/useForm'
import { INVOICE_STATUSES } from '../../store/demoData'
import { useApp } from '../../store/AppContext'
import { formatINR } from '../../utils/formatters'

const EMPTY_INVOICE = {
  invoiceNumber: 'SHS-2026-045',
  clientId: 'cl_1',
  projectId: 'prj_1',
  issueDate: new Date().toISOString().slice(0, 10),
  dueDate: '',
  status: 'Sent',
  paidAmount: 0,
  taxPercent: 18,
  items: [{ description: 'Webflow Development Milestone', qty: 1, rate: 100000 }],
  notes: 'Thank you for partnering with Shailley Studio.',
}

export function InvoiceFormModal({ open, onClose, initialData }) {
  const { clients, projects, invoices, addItem, updateItem } = useApp()

  const { values, errors, handleChange, reset, validate } = useForm(EMPTY_INVOICE, (vals) => {
    const errs = {}
    if (!vals.invoiceNumber.trim()) errs.invoiceNumber = 'Invoice number is required'
    if (!vals.dueDate) errs.dueDate = 'Due date is required'
    return errs
  })

  useEffect(() => {
    if (open) {
      const nextNum = `SHS-2026-0${40 + invoices.length + 1}`
      reset(
        initialData || {
          ...EMPTY_INVOICE,
          invoiceNumber: nextNum,
          clientId: clients[0]?.id || '',
          projectId: projects[0]?.id || '',
        }
      )
    }
  }, [open, initialData, reset, clients, projects, invoices.length])

  const updateLineItem = (idx, field, val) => {
    const next = values.items.map((it, i) =>
      i === idx ? { ...it, [field]: field === 'description' ? val : Number(val) || 0 } : it
    )
    handleChange('items', next)
  }

  const addLineItem = () => {
    handleChange('items', [...values.items, { description: '', qty: 1, rate: 0 }])
  }

  const removeLineItem = (idx) => {
    if (values.items.length === 1) return
    handleChange(
      'items',
      values.items.filter((_, i) => i !== idx)
    )
  }

  const subtotal = (values.items || []).reduce((s, it) => s + it.qty * it.rate, 0)
  const grandTotal = subtotal * (1 + (Number(values.taxPercent) || 0) / 100)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return
    const payload = {
      ...values,
      paidAmount: Number(values.paidAmount) || 0,
      taxPercent: Number(values.taxPercent) || 0,
    }
    if (initialData?.id) {
      updateItem('invoices', initialData.id, payload, 'Invoice')
    } else {
      addItem('invoices', payload, 'inv', 'Invoice')
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initialData ? 'Edit Invoice' : 'Generate Invoice'}
      subtitle="Create GST-ready INR (₹) invoices for studio clients"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField
            label="Invoice Number *"
            value={values.invoiceNumber}
            onChange={(e) => handleChange('invoiceNumber', e.target.value)}
            error={errors.invoiceNumber}
          />
          <SelectField
            label="Status"
            value={values.status}
            onChange={(e) => handleChange('status', e.target.value)}
            options={INVOICE_STATUSES}
          />
          <SelectField
            label="Client"
            value={values.clientId}
            onChange={(e) => handleChange('clientId', e.target.value)}
            options={clients.map((c) => ({ value: c.id, label: c.company }))}
          />
          <SelectField
            label="Project"
            value={values.projectId}
            onChange={(e) => handleChange('projectId', e.target.value)}
            options={projects.map((p) => ({ value: p.id, label: p.name }))}
          />
          <InputField
            label="Issue Date"
            type="date"
            value={values.issueDate}
            onChange={(e) => handleChange('issueDate', e.target.value)}
          />
          <InputField
            label="Due Date *"
            type="date"
            value={values.dueDate}
            onChange={(e) => handleChange('dueDate', e.target.value)}
            error={errors.dueDate}
          />
          <InputField
            label="GST / Tax (%)"
            type="number"
            value={values.taxPercent}
            onChange={(e) => handleChange('taxPercent', e.target.value)}
          />
          <InputField
            label="Paid Amount (INR ₹)"
            type="number"
            value={values.paidAmount}
            onChange={(e) => handleChange('paidAmount', e.target.value)}
          />
        </div>

        {/* Line Items */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-[var(--text-secondary)]">Line Items</label>
            <Button type="button" variant="secondary" size="sm" onClick={addLineItem}>
              <Plus className="w-3.5 h-3.5" /> Add Item
            </Button>
          </div>
          {(values.items || []).map((it, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-2 items-center">
              <input
                className="col-span-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
                placeholder="Description"
                value={it.description}
                onChange={(e) => updateLineItem(idx, 'description', e.target.value)}
              />
              <input
                type="number"
                className="col-span-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-2 text-xs text-[var(--text-primary)]"
                placeholder="Qty"
                value={it.qty}
                onChange={(e) => updateLineItem(idx, 'qty', e.target.value)}
              />
              <input
                type="number"
                className="col-span-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-2 text-xs text-[var(--text-primary)]"
                placeholder="Rate"
                value={it.rate}
                onChange={(e) => updateLineItem(idx, 'rate', e.target.value)}
              />
              <button
                type="button"
                onClick={() => removeLineItem(idx)}
                className="col-span-1 flex justify-center text-[var(--text-muted)] hover:text-rose-400 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="flex justify-between items-center p-3 rounded-xl bg-[var(--bg-elevated)] text-xs">
          <span className="text-[var(--text-muted)]">Grand Total (incl. {values.taxPercent}% GST)</span>
          <span className="text-base font-bold text-amber-400 font-display">
            {formatINR(grandTotal)}
          </span>
        </div>

        <TextareaField
          label="Notes"
          value={values.notes}
          onChange={(e) => handleChange('notes', e.target.value)}
          rows={2}
        />

        <div className="flex justify-end gap-2.5 pt-3 border-t border-[var(--border-subtle)]">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">{initialData ? 'Save Invoice' : 'Generate Invoice'}</Button>
        </div>
      </form>
    </Modal>
  )
}
