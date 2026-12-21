import { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react'
import { INITIAL_DEMO_DATA } from './demoData'
import { generateId } from '../utils/formatters'
import { getPermissionsForRole } from '../features/team/rbac'

const STORAGE_KEY = 'shailley_studio_state_v1'
const THEME_KEY = 'shailley_studio_theme'

const AppContext = createContext(null)

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      return { ...INITIAL_DEMO_DATA, ...parsed }
    }
  } catch (err) {
    console.warn('Failed to load state from LocalStorage:', err)
  }
  return INITIAL_DEMO_DATA
}

export function AppProvider({ children }) {
  const [state, setState] = useState(loadInitialState)
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) || 'dark')
  const [currentUserId, setCurrentUserId] = useState(() => state.team[0]?.id || 'tm_1')
  const [globalSearch, setGlobalSearch] = useState('')
  const [dateRange, setDateRange] = useState('30d')
  const [toasts, setToasts] = useState([])

  // Persist data to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch (err) {
      console.warn('Failed to save state:', err)
    }
  }, [state])

  // Sync dark/light class on <html>
  useEffect(() => {
    const root = document.documentElement
    if (theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    localStorage.setItem(THEME_KEY, theme)
  }, [theme])

  const addToast = useCallback((message, type = 'success') => {
    const id = generateId('toast')
    setToasts((prev) => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3600)
  }, [])

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }, [])

  // Generic CRUD helpers
  const addItem = useCallback(
    (collection, item, prefix, label) => {
      const newItem = { ...item, id: item.id || generateId(prefix) }
      setState((prev) => ({
        ...prev,
        [collection]: [newItem, ...prev[collection]],
      }))
      if (label) addToast(`${label} created successfully`)
      return newItem
    },
    [addToast]
  )

  const updateItem = useCallback(
    (collection, id, patch, label) => {
      setState((prev) => ({
        ...prev,
        [collection]: prev[collection].map((item) =>
          item.id === id ? { ...item, ...patch } : item
        ),
      }))
      if (label) addToast(`${label} updated`)
    },
    [addToast]
  )

  const deleteItem = useCallback(
    (collection, id, label) => {
      setState((prev) => ({
        ...prev,
        [collection]: prev[collection].filter((item) => item.id !== id),
      }))
      if (label) addToast(`${label} deleted`, 'info')
    },
    [addToast]
  )

  const updateCompany = useCallback(
    (patch) => {
      setState((prev) => ({
        ...prev,
        company: { ...prev.company, ...patch },
      }))
      addToast('Studio settings saved')
    },
    [addToast]
  )

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, unread: false })),
    }))
  }, [])

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    setState(INITIAL_DEMO_DATA)
    addToast('Demo data restored to defaults', 'info')
  }, [addToast])

  const currentUser = useMemo(
    () => state.team.find((m) => m.id === currentUserId) || state.team[0],
    [state.team, currentUserId]
  )

  const permissions = useMemo(
    () => getPermissionsForRole(currentUser?.role),
    [currentUser?.role]
  )

  const value = {
    ...state,
    theme,
    setTheme,
    toggleTheme,
    currentUser,
    currentUserId,
    setCurrentUserId,
    permissions,
    globalSearch,
    setGlobalSearch,
    dateRange,
    setDateRange,
    toasts,
    addToast,
    removeToast,
    addItem,
    updateItem,
    deleteItem,
    updateCompany,
    markAllNotificationsRead,
    resetDemoData,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
