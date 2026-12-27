import { defineConfig, devices } from '@playwright/test';

const servers = {
  session: { port: 5180, specs: /auth\.spec\.ts/, timeout: 30_000, wait: 5_000 },
  proposed: { port: 5181, specs: /(?<!auth)\.spec\.ts/, timeout: 60_000, wait: 20_000 },
};

const url = (port: number) => `http://localhost:${port}`;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  workers: 1,
  reporter: 'list',
  use: {
    trace: 'retain-on-failure',
  },
  projects: Object.entries(servers).map(([mode, { port, specs, timeout, wait }]) => ({
    name: `mocks-${mode}`,
    testMatch: specs,
    timeout,
    expect: { timeout: wait },
    use: { ...devices['Desktop Chrome'], baseURL: url(port) },
  })),
  webServer: Object.entries(servers).map(([mode, { port }]) => ({
    command: `pnpm dev --port ${port} --bypass-lock`,
    url: url(port),
    env: { VITE_MOCKS: mode, VITE_CACHE_DIR: `node_modules/.vite-e2e-${mode}` },
    reuseExistingServer: true,
    timeout: 120_000,
  })),
});
