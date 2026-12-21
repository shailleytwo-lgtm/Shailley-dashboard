import { useEffect } from 'react'
import { Modal, Button, InputField, SelectField } from '../../components/ui'
import { useForm } from '../../hooks/useForm'
import { LEAD_SOURCES, LEAD_STATUSES, PROJECT_CATEGORIES } from '../../store/demoData'
import { useApp } from '../../store/AppContext'

const EMPTY_LEAD = {
  name: '',
  company: '',
  email: '',
  phone: '',
  source: 'Website',
  status: 'New',
  value: 150000,
  assignedTo: 'tm_1',
  followUpDate: new Date().toISOString().slice(0, 10),
  serviceInterest: 'Webflow Development',
}

export function LeadFormModal({ open, onClose, initialData }) {
  const { team, addItem, updateItem } = useApp()

  const { values, errors, handleChange, reset, validate } = useForm(EMPTY_LEAD, (vals) => {
    const errs = {}
    if (!vals.name.trim()) errs.name = 'Contact name is required'
    if (!vals.company.trim()) errs.company = 'Company is required'
    if (!vals.email.trim()) errs.email = 'Email is required'
    if (!vals.value || Number(vals.value) <= 0) errs.value = 'Deal value must be > 0'
    return errs
  })

  useEffect(() => {
    if (open) {
      reset(initialData || { ...EMPTY_LEAD, assignedTo: team[0]?.id || 'tm_1' })
    }
  }, [open, initialData, reset, team])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return

    const payload = {
      ...values,
      value: Number(values.value),
    }

    if (initialData?.id) {
      updateItem('leads', initialData.id, payload, 'Lead')
    } else {
      addItem(
        'leads',
        {
          ...payload,
          createdAt: new Date().toISOString().slice(0, 10),
          notes: [],
        },
        'ld',
        'Lead'
      )
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initialData ? 'Edit Lead' : 'Add New Lead'}
      subtitle="Track prospect details, deal value, and follow-up schedule"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField
            label="Contact Name *"
            value={values.name}
            onChange={(e) => handleChange('name', e.target.value)}
            error={errors.name}
            placeholder="e.g. Nikhil Malhotra"
          />
          <InputField
            label="Company *"
            value={values.company}
            onChange={(e) => handleChange('company', e.target.value)}
            error={errors.company}
            placeholder="e.g. FinStack Ledger"
          />
          <InputField
            label="Email *"
            type="email"
            value={values.email}
            onChange={(e) => handleChange('email', e.target.value)}
            error={errors.email}
            placeholder="nikhil@company.in"
          />
          <InputField
            label="Phone"
            value={values.phone}
            onChange={(e) => handleChange('phone', e.target.value)}
            placeholder="+91 98104 55210"
          />
          <SelectField
            label="Lead Source"
            value={values.source}
            onChange={(e) => handleChange('source', e.target.value)}
            options={LEAD_SOURCES}
          />
          <SelectField
            label="Status"
            value={values.status}
            onChange={(e) => handleChange('status', e.target.value)}
            options={LEAD_STATUSES}
          />
          <SelectField
            label="Service Interest"
            value={values.serviceInterest}
            onChange={(e) => handleChange('serviceInterest', e.target.value)}
            options={PROJECT_CATEGORIES}
          />
          <InputField
            label="Estimated Value (INR ₹) *"
            type="number"
            value={values.value}
            onChange={(e) => handleChange('value', e.target.value)}
            error={errors.value}
          />
          <SelectField
            label="Assign To"
            value={values.assignedTo}
            onChange={(e) => handleChange('assignedTo', e.target.value)}
            options={team.map((m) => ({ value: m.id, label: `${m.name} (${m.role})` }))}
          />
          <InputField
            label="Next Follow-Up Date"
            type="date"
            value={values.followUpDate}
            onChange={(e) => handleChange('followUpDate', e.target.value)}
          />
        </div>

        <div className="flex justify-end gap-2.5 pt-3 border-t border-[var(--border-subtle)]">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">{initialData ? 'Save Changes' : 'Create Lead'}</Button>
        </div>
      </form>
    </Modal>
  )
}
