
const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/+$/, '')

const getAuthHeaders = () => {
  const token = localStorage.getItem('forkbrief_token')

  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  }
}

export async function analyzeProject(projectDescription) {
  const response = await fetch(`${API_BASE_URL}/api/analyze`, {
    method: 'POST',
    headers: getAuthHeaders(),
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

export async function submitClarificationAnswers(projectId, answers) {
  const response = await fetch(
    `${API_BASE_URL}/api/clarifications/${projectId}/answers`,
    {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ answers }),
    }
  )

  const data = await response.json().catch(() => null)

  if (!response.ok || !data?.success) {
    throw new Error(data?.message || 'Submitting answers failed')
  }

  return data
}

export async function getProject(projectId) {
  const response = await fetch(
    `${API_BASE_URL}/api/projects/${projectId}`,
    {
      headers: getAuthHeaders(),
    }
  )

  const data = await response.json().catch(() => null)

  if (!response.ok || !data?.success) {
    throw new Error(data?.message || 'Could not retrieve project')
  }

  return data
}
