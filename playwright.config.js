// Testes de ponta a ponta do app. Rodar: npm install && npx playwright install chromium && npm test
const { defineConfig, devices } = require('@playwright/test');
module.exports = defineConfig({
  testDir: 'tests',
  timeout: 30000,
  use: { baseURL: 'http://localhost:8123', ...devices['Pixel 5'], trace: 'off' },
  webServer: { command: 'python3 -m http.server 8123', url: 'http://localhost:8123', reuseExistingServer: true },
  // O app usa a nuvem do config.js; nos testes ela fica desligada para não criar dados reais.
});
