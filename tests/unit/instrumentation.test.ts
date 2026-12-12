import { afterEach, describe, expect, it, vi } from 'vitest'

import { onRequestError, register } from '@/instrumentation'

const logger = { debug: vi.fn(), info: vi.fn(), warn: vi.fn(), error: vi.fn() }
vi.mock('@/lib/logger', () => ({ logger }))

const handler = vi.fn()
const createOnRequestError = vi.fn(() => handler)
const registerHeartbeat = vi.fn()
vi.mock('@gregrickaby/next-datadog/server', () => ({ createOnRequestError, registerHeartbeat }))

afterEach(() => {
  vi.unstubAllEnvs()
  createOnRequestError.mockClear()
  registerHeartbeat.mockClear()
  handler.mockClear()
})

describe('register', () => {
  it('starts the heartbeat on the Node runtime', async () => {
    vi.stubEnv('NEXT_RUNTIME', 'nodejs')
    await register()
    expect(registerHeartbeat).toHaveBeenCalledWith(logger)
  })

  it('skips the heartbeat on the edge runtime', async () => {
    vi.stubEnv('NEXT_RUNTIME', 'edge')
    await register()
    expect(registerHeartbeat).not.toHaveBeenCalled()
  })
})

describe('onRequestError', () => {
  const args = [
    new Error('boom'),
    { path: '/blog?x=1', method: 'GET', headers: {} },
    { routerKind: 'App Router', routePath: '/blog', routeType: 'render' },
  ] as unknown as Parameters<typeof onRequestError>

  it('delegates to the package handler on the Node runtime', async () => {
    vi.stubEnv('NEXT_RUNTIME', 'nodejs')
    await onRequestError(...args)
    expect(createOnRequestError).toHaveBeenCalledWith(logger)
    expect(handler).toHaveBeenCalledWith(...args)
  })

  it('does nothing on the edge runtime', async () => {
    vi.stubEnv('NEXT_RUNTIME', 'edge')
    await onRequestError(...args)
    expect(handler).not.toHaveBeenCalled()
  })
})
