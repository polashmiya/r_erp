import { setupWorker } from 'msw/browser';
import type { MockMode } from '@/config/env';
import { proposedHandlers, sessionHandlers } from './auth-handlers';
import { legacyAntiforgeryHandler } from './legacy-antiforgery';

export async function startMocks(mode: Exclude<MockMode, 'off'>) {
  const handlers =
    mode === 'session'
      ? [...proposedHandlers, ...sessionHandlers]
      : [legacyAntiforgeryHandler, ...proposedHandlers];
  await setupWorker(...handlers).start({ onUnhandledFrame: 'bypass', quiet: true });
}
