import type { Instrumentation } from 'next'

/** A log entry at startup and every 15 minutes, so a log monitor can tell a dead intake key from a quiet site. */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return
  const { logger } = await import('@/lib/logger')
  const { registerHeartbeat } = await import('@gregrickaby/next-datadog/server')
  registerHeartbeat(logger)
}

/**
 * Server errors Next catches while rendering, in route handlers, and in server
 * actions. The Node runtime only, which is where all of this app's code runs.
 */
export const onRequestError: Instrumentation.onRequestError = async (...args) => {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return
  const { logger } = await import('@/lib/logger')
  const { createOnRequestError } = await import('@gregrickaby/next-datadog/server')
  await createOnRequestError(logger)(...args)
}
