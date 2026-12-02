import { defineConfig, devices } from '@playwright/test';

// PORTA diferente por construtor quando vários testam ao mesmo tempo (ex.: PORTA=8791 npm run test:e2e).
const port = Number(process.env.PORTA ?? 8788);

// Os testes rodam contra o servidor local do Cloudflare (wrangler), que aplica public/_headers como no site publicado.
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: `http://localhost:${port}`, trace: 'off' },
  projects: [
    { name: 'computador', use: { ...devices['Desktop Chrome'] } },
    { name: 'celular', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: `npx wrangler dev --port ${port} --inspector-port ${port + 1000}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env.CI,
    env: { WRANGLER_SEND_METRICS: 'false' },
  },
});
