import { useEffect, useRef, useState } from 'react'
import { analyzeProject } from '../services/analysisService'

function useAnalysis(request) {
  const [analysis, setAnalysis] = useState(null)
  const [projectId, setProjectId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const started = useRef(false)

  useEffect(() => {
    if (!request || started.current) return

    started.current = true

    async function runAnalysis() {
      try {
        setLoading(true)
        setError('')

        const result = await analyzeProject(request)

        setAnalysis(result.analysis)
        setProjectId(result.projectId)
      } catch (err) {
        setError(err.message || 'Something went wrong')
      } finally {
        setLoading(false)
      }
    }

    runAnalysis()
  }, [request])

  return {
  analysis,
  setAnalysis,
  projectId,
  loading,
  error,
}
}

export default useAnalysis
