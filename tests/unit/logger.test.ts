import { afterEach, describe, expect, it, vi } from 'vitest'

const stub = { debug: vi.fn(), info: vi.fn(), warn: vi.fn(), error: vi.fn() }
const createLogger = vi.fn(() => stub)
vi.mock('@gregrickaby/next-datadog/server', () => ({ createLogger }))

afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
  createLogger.mockClear()
})

describe('logger', () => {
  it('builds the shared logger for this site', async () => {
    const { logger } = await import('@/lib/logger')
    expect(createLogger).toHaveBeenCalledWith({ service: 'gregrickaby' })
    expect(logger).toBe(stub)
  })

  it('takes the service name from DD_SERVICE when set', async () => {
    vi.stubEnv('DD_SERVICE', 'gregrickaby-staging')
    await import('@/lib/logger')
    expect(createLogger).toHaveBeenCalledWith({ service: 'gregrickaby-staging' })
  })
})
