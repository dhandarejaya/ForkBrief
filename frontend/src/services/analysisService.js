const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/+$/, '')

const getAuthHeaders = (guestAccessToken = null) => {
  const token = localStorage.getItem('forkbrief_token')

  return {
    'Content-Type': 'application/json',

    ...(token && {
      Authorization: `Bearer ${token}`,
    }),

    ...(guestAccessToken && {
      'x-guest-token': guestAccessToken,
    }),
  }
}

// Analyze project using Gemini AI
export async function analyzeProject(projectDescription, signal) {
  const response = await fetch(`${API_BASE_URL}/api/analyze`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({
      projectDescription,
    }),
    signal,
  })

  const data = await response.json().catch(() => null)

  if (!response.ok || !data?.success) {
    throw new Error(
      data?.message || 'Unable to analyze your project. Please try again.'
    )
  }

  if (!data.analysis || !data.projectId) {
    throw new Error('The backend did not return complete analysis data.')
  }

  return data
}

// Submit clarification answers
export async function submitClarificationAnswers(
  projectId,
  answers,
  guestAccessToken = null
) {
  const response = await fetch(
    `${API_BASE_URL}/api/clarifications/${projectId}/answers`,
    {
      method: 'POST',
      headers: getAuthHeaders(guestAccessToken),
      body: JSON.stringify({ answers }),
    }
  )

  const data = await response.json().catch(() => null)

  if (!response.ok || !data?.success) {
    throw new Error(data?.message || 'Submitting answers failed.')
  }

  return data
}

// Get saved project (logged-in users)
export async function getProject(projectId) {
  const response = await fetch(
    `${API_BASE_URL}/api/projects/${projectId}`,
    {
      headers: getAuthHeaders(),
    }
  )

  const data = await response.json().catch(() => null)

  if (!response.ok || !data?.success) {
    throw new Error(data?.message || 'Could not retrieve project.')
  }

  return data
}
