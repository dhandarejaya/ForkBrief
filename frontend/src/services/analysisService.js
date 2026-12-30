const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/+$/, '')

export async function analyzeProject(projectDescription) {
  const response = await fetch(`${API_BASE_URL}/api/analyze`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      projectDescription,
    }),
  })

  const data = await response.json().catch(() => null)

  if (!response.ok || !data?.success) {
    throw new Error(
      data?.message || 'Unable to analyze your project. Please try again.'
    )
  }

  if (!data.analysis) {
    throw new Error('The backend did not return an analysis.')
  }

  return data
}
