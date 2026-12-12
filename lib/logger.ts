import 'server-only'

import { createLogger } from '@gregrickaby/next-datadog/server'

/** Server logs for Datadog. Without `DD_API_KEY`, or outside production, entries go to the console. */
export const logger = createLogger({ service: process.env.DD_SERVICE || 'gregrickaby' })
