import { createContext, useContext, useState, useEffect } from 'react'
import { useAuth } from './AuthContext'

const EntryContext = createContext(null)

export function EntryProvider({ children }) {
  const { authFetch, user } = useAuth()
  const [entries, setEntries] = useState([])
  const [todayEntry, setTodayEntry] = useState(null)
  const [previousEntry, setPreviousEntry] = useState(null)
  const [operatingMode, setOperatingMode] = useState(() => {
    return localStorage.getItem('sovereign_operating_mode') || 'Builder Mode'
  })
  const [loading, setLoading] = useState(false)

  // Save operating mode to localStorage when it changes
  useEffect(() => {
    localStorage.setItem('sovereign_operating_mode', operatingMode)
  }, [operatingMode])

  const fetchEntries = async () => {
    if (!user) return
    setLoading(true)
    try {
      const res = await authFetch('/api/sovereign/entries')
      if (res.ok) {
        const data = await res.json()
        setEntries(data)
        // Find previous entry (the one before today)
        if (data.length > 0) {
          // If the first entry in the list is today, previous is the second
          const isFirstToday = new Date(data[0].date).toDateString() === new Date().toDateString()
          if (isFirstToday && data.length > 1) {
            setPreviousEntry(data[1])
          } else if (!isFirstToday) {
            setPreviousEntry(data[0])
          }
        }
      }
    } catch (error) {
      console.error('Failed to fetch entries:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchTodayEntry = async () => {
    if (!user) return
    setLoading(true)
    try {
      const res = await authFetch('/api/sovereign/entry/today')
      if (res.ok) {
        const data = await res.json()
        setTodayEntry(data)
      }
    } catch (error) {
      console.error('Failed to fetch today entry:', error)
    } finally {
      setLoading(false)
    }
  }

  const saveEntry = async (entryData) => {
    if (!user) return null
    setLoading(true)
    try {
      const res = await authFetch('/api/sovereign/entry', {
        method: 'POST',
        body: JSON.stringify({
          ...entryData,
          operatingMode
        })
      })
      if (!res.ok) {
        const errData = await res.json()
        throw new Error(errData.error || 'Failed to save entry')
      }
      const saved = await res.json()
      setTodayEntry(saved)
      await fetchEntries() // refresh entry list
      return saved
    } finally {
      setLoading(false)
    }
  }

  const transformEntry = async (transformData) => {
    if (!user) return null
    try {
      const res = await authFetch('/api/sovereign/transform', {
        method: 'POST',
        body: JSON.stringify(transformData)
      })
      if (!res.ok) throw new Error('AI transformation failed')
      return await res.json()
    } catch (error) {
      console.error('AI transform failed:', error)
      return null
    }
  }

  const generateWeeklyReport = async (weekStartDate) => {
    if (!user) return null
    setLoading(true)
    try {
      const res = await authFetch('/api/sovereign/weekly-report', {
        method: 'POST',
        body: JSON.stringify({
          userId: user.id,
          weekStartDate: weekStartDate || new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
        })
      })
      if (!res.ok) throw new Error('Weekly report generation failed')
      return await res.json()
    } finally {
      setLoading(false)
    }
  }

  // Load initial data on mount when user changes
  useEffect(() => {
    if (user) {
      fetchTodayEntry()
      fetchEntries()
    } else {
      setEntries([])
      setTodayEntry(null)
      setPreviousEntry(null)
    }
  }, [user])

  const value = {
    entries,
    todayEntry,
    previousEntry,
    operatingMode,
    setOperatingMode,
    loading,
    fetchEntries,
    fetchTodayEntry,
    saveEntry,
    transformEntry,
    generateWeeklyReport
  }

  return <EntryContext.Provider value={value}>{children}</EntryContext.Provider>
}

export function useEntryContext() {
  const context = useContext(EntryContext)
  if (!context) {
    throw new Error('useEntryContext must be used within an EntryProvider')
  }
  return context
}
