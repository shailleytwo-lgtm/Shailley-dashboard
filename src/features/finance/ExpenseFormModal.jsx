import { useEffect } from 'react'
import { Modal, Button, InputField, SelectField, TextareaField } from '../../components/ui'
import { useForm } from '../../hooks/useForm'
import { EXPENSE_CATEGORIES } from '../../store/demoData'
import { useApp } from '../../store/AppContext'

const EMPTY_EXPENSE = {
  title: '',
  category: 'Software & SaaS',
  amount: 15000,
  date: new Date().toISOString().slice(0, 10),
  vendor: '',
  status: 'Paid',
  notes: '',
}

export function ExpenseFormModal({ open, onClose, initialData }) {
  const { addItem, updateItem } = useApp()

  const { values, errors, handleChange, reset, validate } = useForm(EMPTY_EXPENSE, (vals) => {
    const errs = {}
    if (!vals.title.trim()) errs.title = 'Expense title is required'
    if (!vals.amount || Number(vals.amount) <= 0) errs.amount = 'Amount must be > 0'
    return errs
  })

  useEffect(() => {
    if (open) reset(initialData || EMPTY_EXPENSE)
  }, [open, initialData, reset])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return
    const payload = { ...values, amount: Number(values.amount) }
    if (initialData?.id) {
      updateItem('expenses', initialData.id, payload, 'Expense')
    } else {
      addItem('expenses', payload, 'exp', 'Expense')
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initialData ? 'Edit Expense' : 'Record Expense'}
      subtitle="Track studio operating costs and vendor payouts in INR (₹)"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <InputField
          label="Expense Title *"
          value={values.title}
          onChange={(e) => handleChange('title', e.target.value)}
          error={errors.title}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <SelectField
            label="Category"
            value={values.category}
            onChange={(e) => handleChange('category', e.target.value)}
            options={EXPENSE_CATEGORIES}
          />
          <InputField
            label="Amount (INR ₹) *"
            type="number"
            value={values.amount}
            onChange={(e) => handleChange('amount', e.target.value)}
            error={errors.amount}
          />
          <InputField
            label="Vendor"
            value={values.vendor}
            onChange={(e) => handleChange('vendor', e.target.value)}
          />
          <InputField
            label="Date"
            type="date"
            value={values.date}
            onChange={(e) => handleChange('date', e.target.value)}
          />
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
          <Button type="submit">{initialData ? 'Save Expense' : 'Record Expense'}</Button>
        </div>
      </form>
    </Modal>
  )
}
