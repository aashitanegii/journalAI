import { useState } from 'react'
import { useEntryContext } from '../context/EntryContext'

export default function useWeeklyReport() {
  const { generateWeeklyReport } = useEntryContext()
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchReport = async (weekStartDate) => {
    setLoading(true)
    setError(null)
    try {
      const data = await generateWeeklyReport(weekStartDate)
      if (data) {
        setReport(data)
      } else {
        throw new Error('Could not generate weekly report')
      }
      return data;
    } catch (err) {
      console.error(err)
      setError(err.message || 'Failed to generate Weekly Soul Report')
      return null
    } finally {
      setLoading(false)
    }
  }

  return {
    report,
    loading,
    error,
    fetchReport,
    setReport
  }
}
