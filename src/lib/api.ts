export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

/** POST JSON to our serverless API with a timeout and friendly error messages. */
export async function postJSON<T>(path: string, body: unknown, timeoutMs = 15_000): Promise<T> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), timeoutMs)
  let res: Response
  try {
    res = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    })
  } catch {
    throw new ApiError('Network error — please check your connection and try again.', 0)
  } finally {
    window.clearTimeout(timer)
  }

  let data: unknown = null
  try {
    data = await res.json()
  } catch {
    /* non-JSON response */
  }
  if (!res.ok) {
    const serverMsg = data && typeof data === 'object' && 'error' in data ? (data as { error: unknown }).error : null
    const message = typeof serverMsg === 'string' && serverMsg ? serverMsg : 'Something went wrong on our side. Please try again or call us.'
    throw new ApiError(message, res.status)
  }
  return data as T
}
