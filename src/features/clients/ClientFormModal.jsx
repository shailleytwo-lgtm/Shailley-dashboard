import { useEffect } from 'react'
import { Modal, Button, InputField, SelectField, TextareaField } from '../../components/ui'
import { useForm } from '../../hooks/useForm'
import { useApp } from '../../store/AppContext'

const EMPTY_CLIENT = {
  name: '',
  company: '',
  industry: '',
  email: '',
  phone: '',
  location: '',
  website: '',
  status: 'Active',
  notes: '',
}

export function ClientFormModal({ open, onClose, initialData }) {
  const { addItem, updateItem } = useApp()

  const { values, errors, handleChange, reset, validate } = useForm(EMPTY_CLIENT, (vals) => {
    const errs = {}
    if (!vals.name.trim()) errs.name = 'Primary contact name is required'
    if (!vals.company.trim()) errs.company = 'Company name is required'
    if (!vals.email.trim()) errs.email = 'Email is required'
    return errs
  })

  useEffect(() => {
    if (open) reset(initialData || EMPTY_CLIENT)
  }, [open, initialData, reset])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return
    if (initialData?.id) {
      updateItem('clients', initialData.id, values, 'Client')
    } else {
      addItem(
        'clients',
        {
          ...values,
          joinedAt: new Date().toISOString().slice(0, 10),
          communications: [],
          documents: [],
        },
        'cl',
        'Client'
      )
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initialData ? 'Edit Client' : 'Add New Client'}
      subtitle="Manage client profile, company details, and contact info"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField
            label="Primary Contact *"
            value={values.name}
            onChange={(e) => handleChange('name', e.target.value)}
            error={errors.name}
          />
          <InputField
            label="Company Name *"
            value={values.company}
            onChange={(e) => handleChange('company', e.target.value)}
            error={errors.company}
          />
          <InputField
            label="Email *"
            type="email"
            value={values.email}
            onChange={(e) => handleChange('email', e.target.value)}
            error={errors.email}
          />
          <InputField
            label="Phone"
            value={values.phone}
            onChange={(e) => handleChange('phone', e.target.value)}
          />
          <InputField
            label="Industry"
            value={values.industry}
            onChange={(e) => handleChange('industry', e.target.value)}
            placeholder="e.g. Fintech SaaS"
          />
          <InputField
            label="Location"
            value={values.location}
            onChange={(e) => handleChange('location', e.target.value)}
            placeholder="e.g. Mumbai, India"
          />
          <InputField
            label="Website"
            value={values.website}
            onChange={(e) => handleChange('website', e.target.value)}
            placeholder="https://..."
          />
          <SelectField
            label="Status"
            value={values.status}
            onChange={(e) => handleChange('status', e.target.value)}
            options={['Active', 'On Hold', 'Completed']}
          />
        </div>
        <TextareaField
          label="Account Notes"
          value={values.notes}
          onChange={(e) => handleChange('notes', e.target.value)}
        />
        <div className="flex justify-end gap-2.5 pt-3 border-t border-[var(--border-subtle)]">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">{initialData ? 'Save Client' : 'Create Client'}</Button>
        </div>
      </form>
    </Modal>
  )
}
