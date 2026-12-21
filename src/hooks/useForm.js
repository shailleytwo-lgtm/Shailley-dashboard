import { useState, useCallback } from 'react'

/**
 * Lightweight form state + validation hook for modal & settings forms.
 */
export function useForm(initialValues, validateFn) {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})

  const handleChange = useCallback((name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => {
      if (!prev[name]) return prev
      const next = { ...prev }
      delete next[name]
      return next
    })
  }, [])

  const reset = useCallback(
    (nextValues = initialValues) => {
      setValues(nextValues)
      setErrors({})
    },
    [initialValues]
  )

  const validate = useCallback(() => {
    if (!validateFn) return true
    const nextErrors = validateFn(values)
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }, [values, validateFn])

  return { values, errors, setValues, setErrors, handleChange, reset, validate }
}
