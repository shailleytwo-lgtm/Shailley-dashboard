import { useEffect } from 'react'
import { Modal, Button, InputField, SelectField, TextareaField } from '../../components/ui'
import { useForm } from '../../hooks/useForm'
import { TASK_PRIORITIES, TASK_STATUSES } from '../../store/demoData'
import { useApp } from '../../store/AppContext'

const EMPTY_TASK = {
  title: '',
  projectId: 'prj_1',
  assigneeId: 'tm_4',
  priority: 'Medium',
  status: 'Todo',
  dueDate: new Date().toISOString().slice(0, 10),
  description: '',
}

export function TaskFormModal({ open, onClose, initialData }) {
  const { projects, team, addItem, updateItem } = useApp()

  const { values, errors, handleChange, reset, validate } = useForm(EMPTY_TASK, (vals) => {
    const errs = {}
    if (!vals.title.trim()) errs.title = 'Task title is required'
    if (!vals.dueDate) errs.dueDate = 'Due date is required'
    return errs
  })

  useEffect(() => {
    if (open) {
      reset(
        initialData || {
          ...EMPTY_TASK,
          projectId: projects[0]?.id || '',
          assigneeId: team[0]?.id || '',
        }
      )
    }
  }, [open, initialData, reset, projects, team])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return
    if (initialData?.id) {
      updateItem('tasks', initialData.id, values, 'Task')
    } else {
      addItem('tasks', values, 'tsk', 'Task')
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initialData ? 'Edit Task' : 'Create Task'}
      subtitle="Assign deliverables to team members with priority and due dates"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <InputField
          label="Task Title *"
          value={values.title}
          onChange={(e) => handleChange('title', e.target.value)}
          error={errors.title}
          placeholder="e.g. Implement Webflow CMS filters"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <SelectField
            label="Project"
            value={values.projectId}
            onChange={(e) => handleChange('projectId', e.target.value)}
            options={projects.map((p) => ({ value: p.id, label: p.name }))}
          />
          <SelectField
            label="Assignee"
            value={values.assigneeId}
            onChange={(e) => handleChange('assigneeId', e.target.value)}
            options={team.map((m) => ({ value: m.id, label: m.name }))}
          />
          <SelectField
            label="Priority"
            value={values.priority}
            onChange={(e) => handleChange('priority', e.target.value)}
            options={TASK_PRIORITIES}
          />
          <SelectField
            label="Status"
            value={values.status}
            onChange={(e) => handleChange('status', e.target.value)}
            options={TASK_STATUSES}
          />
          <InputField
            label="Due Date *"
            type="date"
            value={values.dueDate}
            onChange={(e) => handleChange('dueDate', e.target.value)}
            error={errors.dueDate}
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
          <Button type="submit">{initialData ? 'Save Task' : 'Create Task'}</Button>
        </div>
      </form>
    </Modal>
  )
}
