import { setupWorker } from 'msw/browser';
import type { MockMode } from '@/config/env';
import { proposedHandlers, sessionHandlers } from './auth-handlers';

export async function startMocks(mode: Exclude<MockMode, 'off'>) {
  const handlers =
    mode === 'session' ? [...proposedHandlers, ...sessionHandlers] : proposedHandlers;
  await setupWorker(...handlers).start({ onUnhandledFrame: 'bypass', quiet: true });
}
