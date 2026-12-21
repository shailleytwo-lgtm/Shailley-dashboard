import { useEffect } from 'react'
import { Modal, Button, InputField, SelectField, TextareaField } from '../../components/ui'
import { useForm } from '../../hooks/useForm'
import { PROJECT_CATEGORIES } from '../../store/demoData'
import { useApp } from '../../store/AppContext'

const EMPTY_SERVICE = {
  code: '07',
  name: '',
  category: 'Webflow Development',
  description: '',
  basePrice: 150000,
  deliveryWeeks: 4,
  activeClients: 1,
  status: 'Active',
}

export function ServiceFormModal({ open, onClose, initialData }) {
  const { services, addItem, updateItem } = useApp()

  const { values, errors, handleChange, reset, validate } = useForm(EMPTY_SERVICE, (vals) => {
    const errs = {}
    if (!vals.name.trim()) errs.name = 'Service name is required'
    if (!vals.basePrice || Number(vals.basePrice) <= 0) errs.basePrice = 'Base price must be > 0'
    return errs
  })

  useEffect(() => {
    if (open) {
      const nextCode = String(services.length + 1).padStart(2, '0')
      reset(initialData || { ...EMPTY_SERVICE, code: nextCode })
    }
  }, [open, initialData, reset, services.length])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return
    const payload = {
      ...values,
      basePrice: Number(values.basePrice),
      deliveryWeeks: Number(values.deliveryWeeks) || 2,
      activeClients: Number(values.activeClients) || 0,
    }
    if (initialData?.id) {
      updateItem('services', initialData.id, payload, 'Service')
    } else {
      addItem('services', payload, 'srv', 'Service')
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initialData ? 'Edit Service' : 'Add Studio Service'}
      subtitle="Define service tiers, base pricing, and delivery timelines"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField
            label="Service Name *"
            value={values.name}
            onChange={(e) => handleChange('name', e.target.value)}
            error={errors.name}
          />
          <SelectField
            label="Category"
            value={values.category}
            onChange={(e) => handleChange('category', e.target.value)}
            options={PROJECT_CATEGORIES}
          />
          <InputField
            label="Base Price (INR ₹) *"
            type="number"
            value={values.basePrice}
            onChange={(e) => handleChange('basePrice', e.target.value)}
            error={errors.basePrice}
          />
          <InputField
            label="Delivery (Weeks)"
            type="number"
            value={values.deliveryWeeks}
            onChange={(e) => handleChange('deliveryWeeks', e.target.value)}
          />
        </div>
        <TextareaField
          label="Description"
          value={values.description}
          onChange={(e) => handleChange('description', e.target.value)}
        />
        <div className="flex justify-end gap-2.5 pt-3 border-t border-[var(--border-subtle)]">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">{initialData ? 'Save Service' : 'Add Service'}</Button>
        </div>
      </form>
    </Modal>
  )
}
