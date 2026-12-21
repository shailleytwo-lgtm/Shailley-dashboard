import { useEffect } from 'react'
import { Modal, Button, InputField, SelectField } from '../../components/ui'
import { useForm } from '../../hooks/useForm'
import { TEAM_ROLES } from '../../store/demoData'
import { useApp } from '../../store/AppContext'

const EMPTY_MEMBER = {
  name: '',
  email: '',
  phone: '',
  role: 'Developer',
  department: 'Web Engineering',
  status: 'Active',
  capacity: 80,
  hourlyRate: 2200,
  skills: [],
}

export function TeamFormModal({ open, onClose, initialData }) {
  const { addItem, updateItem } = useApp()

  const { values, errors, handleChange, reset, validate } = useForm(EMPTY_MEMBER, (vals) => {
    const errs = {}
    if (!vals.name.trim()) errs.name = 'Full name is required'
    if (!vals.email.trim()) errs.email = 'Email is required'
    return errs
  })

  useEffect(() => {
    if (open) {
      reset(
        initialData
          ? { ...initialData, skillsText: (initialData.skills || []).join(', ') }
          : { ...EMPTY_MEMBER, skillsText: '' }
      )
    }
  }, [open, initialData, reset])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return
    const skills = (values.skillsText || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    const payload = {
      name: values.name,
      email: values.email,
      phone: values.phone,
      role: values.role,
      department: values.department,
      status: values.status,
      capacity: Math.min(100, Math.max(0, Number(values.capacity) || 0)),
      hourlyRate: Number(values.hourlyRate) || 2000,
      skills,
    }

    if (initialData?.id) {
      updateItem('team', initialData.id, payload, 'Team member')
    } else {
      addItem(
        'team',
        { ...payload, joinedAt: new Date().toISOString().slice(0, 10) },
        'tm',
        'Team member'
      )
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initialData ? 'Edit Team Member' : 'Add Team Member'}
      subtitle="Configure role-based permissions, department, and capacity"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField
            label="Full Name *"
            value={values.name}
            onChange={(e) => handleChange('name', e.target.value)}
            error={errors.name}
          />
          <InputField
            label="Work Email *"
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
          <SelectField
            label="Role (RBAC)"
            value={values.role}
            onChange={(e) => handleChange('role', e.target.value)}
            options={TEAM_ROLES}
          />
          <InputField
            label="Department"
            value={values.department}
            onChange={(e) => handleChange('department', e.target.value)}
          />
          <InputField
            label="Workload Capacity (%)"
            type="number"
            min="0"
            max="100"
            value={values.capacity}
            onChange={(e) => handleChange('capacity', e.target.value)}
          />
          <InputField
            label="Hourly Rate (INR ₹)"
            type="number"
            value={values.hourlyRate}
            onChange={(e) => handleChange('hourlyRate', e.target.value)}
          />
          <SelectField
            label="Status"
            value={values.status}
            onChange={(e) => handleChange('status', e.target.value)}
            options={['Active', 'On Hold']}
          />
        </div>
        <InputField
          label="Skills (comma separated)"
          value={values.skillsText || ''}
          onChange={(e) => handleChange('skillsText', e.target.value)}
          placeholder="Webflow, Figma, React"
        />
        <div className="flex justify-end gap-2.5 pt-3 border-t border-[var(--border-subtle)]">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">{initialData ? 'Save Member' : 'Add Member'}</Button>
        </div>
      </form>
    </Modal>
  )
}
