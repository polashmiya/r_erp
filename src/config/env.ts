export type MockMode = 'session' | 'proposed' | 'off';

const mockModes: MockMode[] = ['session', 'proposed', 'off'];

function readMockMode(value: string | undefined): MockMode {
  return mockModes.includes(value as MockMode) ? (value as MockMode) : 'off';
}

const mocks = import.meta.env.DEV ? readMockMode(import.meta.env.VITE_MOCKS) : 'off';

export const env = {
  apiOrigin: import.meta.env.VITE_API_ORIGIN ?? '',
  mocks,
  dev: import.meta.env.DEV,
  demoAccount: mocks === 'session' ? { login: 'admin', password: 'Admin@123' } : undefined,
} as const;
