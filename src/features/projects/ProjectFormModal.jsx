import { useEffect } from 'react'
import { Modal, Button, InputField, SelectField, TextareaField } from '../../components/ui'
import { useForm } from '../../hooks/useForm'
import { PROJECT_CATEGORIES, PROJECT_STATUSES } from '../../store/demoData'
import { useApp } from '../../store/AppContext'

const EMPTY_PROJECT = {
  name: '',
  clientId: 'cl_1',
  category: 'Webflow Development',
  status: 'Planning',
  progress: 0,
  budget: 200000,
  paidAmount: 0,
  startDate: new Date().toISOString().slice(0, 10),
  deadline: '',
  teamIds: ['tm_1'],
  description: '',
}

export function ProjectFormModal({ open, onClose, initialData }) {
  const { clients, team, addItem, updateItem } = useApp()

  const { values, errors, handleChange, reset, validate } = useForm(EMPTY_PROJECT, (vals) => {
    const errs = {}
    if (!vals.name.trim()) errs.name = 'Project name is required'
    if (!vals.deadline) errs.deadline = 'Deadline is required'
    if (!vals.budget || Number(vals.budget) <= 0) errs.budget = 'Budget must be > 0'
    return errs
  })

  useEffect(() => {
    if (open) {
      reset(initialData || { ...EMPTY_PROJECT, clientId: clients[0]?.id || '' })
    }
  }, [open, initialData, reset, clients])

  const toggleMember = (id) => {
    const current = values.teamIds || []
    const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id]
    handleChange('teamIds', next)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return
    const payload = {
      ...values,
      budget: Number(values.budget),
      paidAmount: Number(values.paidAmount) || 0,
      progress: Math.min(100, Math.max(0, Number(values.progress) || 0)),
    }
    if (initialData?.id) {
      updateItem('projects', initialData.id, payload, 'Project')
    } else {
      addItem(
        'projects',
        {
          ...payload,
          milestones: [],
          attachments: [],
          activity: [
            {
              id: `act_${Date.now()}`,
              date: new Date().toISOString().slice(0, 10),
              text: 'Project created in Shailley Studio.',
            },
          ],
        },
        'prj',
        'Project'
      )
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initialData ? 'Edit Project' : 'Create New Project'}
      subtitle="Assign client, budget, timeline, and delivery team"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField
            label="Project Name *"
            className="sm:col-span-2"
            value={values.name}
            onChange={(e) => handleChange('name', e.target.value)}
            error={errors.name}
            placeholder="e.g. Kinetix Webflow Revamp"
          />
          <SelectField
            label="Client"
            value={values.clientId}
            onChange={(e) => handleChange('clientId', e.target.value)}
            options={clients.map((c) => ({ value: c.id, label: c.company }))}
          />
          <SelectField
            label="Category"
            value={values.category}
            onChange={(e) => handleChange('category', e.target.value)}
            options={PROJECT_CATEGORIES}
          />
          <SelectField
            label="Status"
            value={values.status}
            onChange={(e) => handleChange('status', e.target.value)}
            options={PROJECT_STATUSES}
          />
          <InputField
            label="Progress (%)"
            type="number"
            min="0"
            max="100"
            value={values.progress}
            onChange={(e) => handleChange('progress', e.target.value)}
          />
          <InputField
            label="Budget (INR ₹) *"
            type="number"
            value={values.budget}
            onChange={(e) => handleChange('budget', e.target.value)}
            error={errors.budget}
          />
          <InputField
            label="Paid Amount (INR ₹)"
            type="number"
            value={values.paidAmount}
            onChange={(e) => handleChange('paidAmount', e.target.value)}
          />
          <InputField
            label="Start Date"
            type="date"
            value={values.startDate}
            onChange={(e) => handleChange('startDate', e.target.value)}
          />
          <InputField
            label="Deadline *"
            type="date"
            value={values.deadline}
            onChange={(e) => handleChange('deadline', e.target.value)}
            error={errors.deadline}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
            Assign Team Members
          </label>
          <div className="flex flex-wrap gap-2">
            {team.map((m) => {
              const active = (values.teamIds || []).includes(m.id)
              return (
                <button
                  type="button"
                  key={m.id}
                  onClick={() => toggleMember(m.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs border cursor-pointer transition-colors ${
                    active
                      ? 'bg-amber-400/15 border-amber-400/40 text-amber-400 font-semibold'
                      : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                  }`}
                >
                  {m.name}
                </button>
              )
            })}
          </div>
        </div>

        <TextareaField
          label="Project Scope"
          value={values.description}
          onChange={(e) => handleChange('description', e.target.value)}
        />

        <div className="flex justify-end gap-2.5 pt-3 border-t border-[var(--border-subtle)]">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">{initialData ? 'Save Project' : 'Create Project'}</Button>
        </div>
      </form>
    </Modal>
  )
}
