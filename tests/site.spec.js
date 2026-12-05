// Site da oficina (raiz): menu, agendamento, rastreamento e motor. Sem nuvem (config.js vazio).
const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.route('**/config.js', r => r.fulfill({ contentType: 'application/javascript', body: 'window.VAZ_CONFIG={};' }));
});

test('abre sem erros, com dados da Levi e menu acessível', async ({ page }) => {
  const erros = [];
  page.on('pageerror', e => erros.push(e.message));
  await page.goto('/');
  await expect(page.locator('h1')).toContainText('Cuide do seu carro com quem entende');
  await expect(page.locator('#gradeServicos .servico')).toHaveCount(6);
  await expect(page.locator('#numNota')).toHaveText('4,9');
  const menu = page.locator('#abrirMenu');
  await menu.click();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  expect(erros).toEqual([]);
});

test('agendamento valida os campos e, sem nuvem, manda pelo WhatsApp', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => { window.abertos = []; window.open = (u) => { window.abertos.push(u); }; });
  await page.click('#agEnviar');
  await expect(page.locator('#agNomeErro')).toHaveText('Digite seu nome.');
  await expect(page.locator('#agNome')).toBeFocused();
  await expect(page.locator('#agNome')).toHaveAttribute('aria-invalid', 'true');
  await page.fill('#agNome', 'Cliente Teste');
  await page.fill('#agTel', '15999990000');
  await expect(page.locator('#agTel')).toHaveValue('(15) 99999-0000');
  await page.selectOption('#agServ', 'Freios e Suspensão');
  await page.fill('#agPlaca', 'abc1d23');
  await page.click('#agEnviar');
  await expect(page.locator('#agOk')).toBeVisible();
  await expect(page.locator('#agCodigo')).toHaveText(/^LEVI-[A-Z0-9]{4}$/);
  const url = await page.evaluate(() => window.abertos[0]);
  expect(decodeURIComponent(url)).toContain('Freios e Suspensão');
  await expect(page.locator('#meusPedidos')).toBeVisible();
});

test('botão de serviço escolhe o serviço no formulário', async ({ page }) => {
  await page.goto('/');
  await page.click('#gradeServicos .servico >> nth=2');
  await expect(page.locator('#agServ')).toHaveValue('Alinhamento e Balanceamento');
});

test('rastreamento: código inválido avisa e a demonstração anda até pronto', async ({ page }) => {
  await page.goto('/');
  await page.fill('#rastCodigo', 'abc');
  await page.click('#rastForm button[type=submit]');
  await expect(page.locator('#rastErro')).toBeVisible();
  await page.click('#rastDemo');
  await expect(page.locator('.etapa[data-etapa="orcamento"]')).toHaveAttribute('data-estado', 'agora', { timeout: 5000 });
  await expect(page.locator('.etapa[data-etapa="pronto"]')).toHaveAttribute('data-estado', 'agora', { timeout: 20000 });
  await expect(page.locator('#rastAnuncio')).toContainText('Pronto para retirar');
  await expect(page.locator('.etapa[aria-current="step"]')).toHaveCount(1);
});

test('botão "Testar o app" abre a versão de teste com dados de exemplo', async ({ page, context }) => {
  await page.goto('/');
  const botao = page.locator('#testarApp a');
  await expect(botao).toHaveAttribute('href', '/teste/');
  const [aba] = await Promise.all([context.waitForEvent('page'), botao.click()]);
  await aba.waitForLoadState();
  await expect(aba).toHaveTitle(/Teste/);
  expect(await aba.evaluate(() => window.MODO_TESTE === true && db.os.length > 0)).toBe(true);
});

test('com movimento reduzido o motor aparece montado, sem animação', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.route('**/config.js', r => r.fulfill({ contentType: 'application/javascript', body: 'window.VAZ_CONFIG={};' }));
  await page.goto('/');
  await expect(page.locator('#motor')).toHaveClass(/estatico/);
  await expect(page.locator('#motorEtapas li')).toHaveCount(10);
  await ctx.close();
});
