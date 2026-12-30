import { useEffect, useState } from 'react'
import { analyzeProject } from '../services/analysisService'

function useAnalysis(request) {
  const [analysis, setAnalysis] = useState(null)
  const [projectId, setProjectId] = useState(null)
  const [guestAccessToken, setGuestAccessToken] = useState(null)

  const [loading, setLoading] = useState(Boolean(request))
  const [error, setError] = useState('')

  useEffect(() => {
    if (!request?.trim()) {
      setAnalysis(null)
      setProjectId(null)
      setGuestAccessToken(null)
      setLoading(false)
      setError('')
      return
    }

    const controller = new AbortController()
    let active = true

    async function runAnalysis() {
      try {
        setLoading(true)
        setError('')
        setAnalysis(null)
        setProjectId(null)
        setGuestAccessToken(null)

        const result = await analyzeProject(
          request,
          controller.signal
        )

        if (!active) return

        setAnalysis(result.analysis)
        setProjectId(result.projectId)
        setGuestAccessToken(result.guestAccessToken || null)

      } catch (err) {
        if (!active || err.name === 'AbortError') return

        setError(err.message || 'Something went wrong.')

      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    runAnalysis()

    return () => {
      active = false
      controller.abort()
    }
  }, [request])

  return {
    analysis,
    setAnalysis,
    projectId,
    guestAccessToken,
    loading,
    error,
  }
}

export default useAnalysis
