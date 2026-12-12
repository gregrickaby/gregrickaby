import { afterEach, describe, expect, it, vi } from 'vitest'

const { initDatadog, onRouterTransitionStart } = vi.hoisted(() => ({
  initDatadog: vi.fn(),
  onRouterTransitionStart: vi.fn(),
}))

vi.mock('@gregrickaby/next-datadog/client', () => ({ initDatadog, onRouterTransitionStart }))

afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
  initDatadog.mockReset()
})

describe('instrumentation-client', () => {
  it('starts Datadog with the values next.config inlines', async () => {
    vi.stubEnv('DD_APPLICATION_ID', 'app-id')
    vi.stubEnv('DD_CLIENT_TOKEN', 'client-token')
    vi.stubEnv('DD_SITE', 'us5.datadoghq.com')
    vi.stubEnv('DD_SERVICE', 'gregrickaby')
    vi.stubEnv('DD_ENV', 'production')
    vi.stubEnv('DD_VERSION', 'abc123')
    await import('@/instrumentation-client')
    expect(initDatadog).toHaveBeenCalledWith({
      applicationId: 'app-id',
      clientToken: 'client-token',
      site: 'us5.datadoghq.com',
      service: 'gregrickaby',
      env: 'production',
      version: 'abc123',
    })
  })

  it('re-exports the router transition hook', async () => {
    const client = await import('@/instrumentation-client')
    expect(client.onRouterTransitionStart).toBe(onRouterTransitionStart)
  })
})
