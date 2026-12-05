// Testes de ponta a ponta. Rodar: npm ci && npx playwright install chromium && npm test
// O site é gerado (next build → out/) e servido como arquivos estáticos, igual à Vercel.
const { defineConfig, devices } = require('@playwright/test');
module.exports = defineConfig({
  testDir: 'tests',
  timeout: 30000,
  use: { baseURL: 'http://localhost:8123', ...devices['Pixel 5'], trace: 'off' },
  webServer: { command: 'npm run build && python3 -m http.server 8123 -d out', url: 'http://localhost:8123', reuseExistingServer: true, timeout: 180000 },
  // O app usa a nuvem do config.js; nos testes ela fica desligada para não criar dados reais.
});
