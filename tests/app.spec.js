// Fluxos principais do app, sem nuvem (config.js trocado por um vazio).
// A maioria roda na versão de teste (/teste/), que começa com os dados de exemplo.
const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.route('**/config.js', r => r.fulfill({ contentType: 'application/javascript', body: 'window.VAZ_CONFIG={};' }));
  await page.goto('/teste/');
});

test('cria orçamento com cliente novo e soma o total', async ({ page }) => {
  await page.click('#fab');
  await page.selectOption('[data-f=carroId]', 'novo');
  await page.fill('[data-f="novo.nome"]', 'Cliente Teste');
  await page.fill('[data-f="novo.placa"]', 'tst1a23');
  await page.fill('[data-f="novo.modelo"]', 'Gol');
  await page.fill('[data-f=relato]', 'Barulho no freio');
  await page.click('[data-act=addCat][data-n="0"]');   // Troca de óleo e filtro, R$ 40
  await page.click('[data-act=addCat][data-n="1"]');   // Alinhamento, R$ 60
  await expect(page.locator('#tot')).toHaveText('R$ 100,00');
  await page.click('[data-act=salvarOS]');
  await expect(page.locator('.paper .kind')).toContainText('Orçamento');
  await expect(page.locator('.paper')).toContainText('TST1A23');
});

test('pacote adiciona todos os itens no orçamento', async ({ page }) => {
  await page.click('[data-tab=config]');
  await page.click('[data-act=irPrecos]');
  await page.click('[data-act=pacNovo]');
  await page.fill('[data-pk=nome]', 'Revisão básica');
  await page.selectOption('#pacAddSel', '0');
  await page.selectOption('#pacAddSel', '1');
  await page.click('[data-act=pacSalvar]');
  await page.click('[data-tab=os]');
  await page.click('#fab');
  await page.click('[data-act=addPac]');
  await expect(page.locator('.item')).toHaveCount(2);
  await expect(page.locator('#tot')).toHaveText('R$ 100,00');
});

test('PIN do dono tranca Ajustes e desconto', async ({ page }) => {
  await page.click('[data-tab=config]');
  await page.fill('#pinNovo', '4321');
  await page.fill('#pinNovo2', '4321');
  await page.click('[data-act=pinCriar]');
  await page.click('[data-act=fecharAviso]');
  await page.click('[data-act=pinBloquear]');
  await page.click('[data-tab=config]');
  await expect(page.locator('#pinEntrar')).toBeVisible();
  await page.fill('#pinEntrar', '0000');
  await page.click('[data-act=pinEntrar]');
  await expect(page.locator('#pinMsg')).toContainText('PIN incorreto');
  await page.click('[data-tab=os]');
  await page.click('.card[data-act=abrirOS] >> nth=0');
  await page.click('[data-act=editarOS]');
  await expect(page.locator('input[placeholder="Só o dono"]')).toBeDisabled();
});

test('pagamento com fiado e comprovante de entrega', async ({ page }) => {
  await page.click('[data-act=filtro][data-v=pronto]');
  await page.click('.card[data-act=abrirOS] >> nth=0');
  await page.fill('#pgValor', '500');
  await page.click('[data-act=pgRegistrar]');
  await page.selectOption('#pgForma', 'fiado');
  await page.click('[data-act=pgRegistrar]');
  await expect(page.locator('#pgForma')).toHaveCount(0);        // tudo pago ou combinado
  await page.click('[data-act=pgReceber]');
  await expect(page.locator('text=Quitado')).toBeVisible();
  await page.click('[data-act=avancar]');
  await expect(page.locator('.paper .kind')).toContainText('Comprovante de entrega');
  await expect(page.locator('.paper')).toContainText('Próxima revisão sugerida');
});

test('equipe: mecânico não cria orçamento', async ({ page }) => {
  await page.click('[data-tab=config]');
  await page.fill('#pinNovo', '4321'); await page.fill('#pinNovo2', '4321');
  await page.click('[data-act=pinCriar]'); await page.click('[data-act=fecharAviso]');
  await page.click('[data-act=membroNovo]');
  await page.fill('#mNome', 'João'); await page.selectOption('#mCargo', 'mecanico');
  await page.click('[data-act=membroSalvar]');
  await page.click('#quemBtn');
  await page.click('[data-act=quemSel]:has-text("João")');
  await page.click('[data-act=quemEntrar]');
  await expect(page.locator('#fab')).toBeHidden();
  await page.click('[data-act=filtro][data-v=todas]');
  await page.click('.card[data-act=abrirOS] >> nth=0');
  await expect(page.locator('[data-act=editarOS]')).toHaveCount(0);
});

test('aguardando peça, assinatura e baixa no estoque', async ({ page }) => {
  await page.click('[data-tab=config]');
  await page.click('[data-act=irPrecos]');
  const idx = await page.evaluate(() => db.cfg.catalogo.findIndex(c => c.tipo === 'peca'));
  await page.fill(`input[data-cat="${idx}"][data-k=estoque]`, '5');
  await page.click('[data-tab=os]');
  await page.click('#fab');
  await page.selectOption('[data-f=carroId]', 'k1');
  await page.fill('[data-f=relato]', 'Teste');
  await page.click(`[data-act=addCat][data-n="${idx}"]`);
  await page.click('[data-act=salvarOS]');
  await page.click('[data-act=avancar]');
  await page.click('[data-act=pecaAbrir]');
  await page.fill('#pecaDesc', 'Filtro');
  await page.click('[data-act=pecaSalvar]');
  await expect(page.locator('.card.aviso b', { hasText: 'Aguardando peça: Filtro' })).toBeVisible();
  await page.click('[data-act=pecaChegou]');
  await page.click('[data-act=avancar]');
  await page.click('[data-act=avancar]');
  await page.click('[data-act=avisoFechar]');
  await page.click('[data-act=assinar]');
  const b = await page.locator('#assinaturaCanvas').boundingBox();
  await page.mouse.move(b.x + 20, b.y + 40); await page.mouse.down(); await page.mouse.move(b.x + 200, b.y + 80); await page.mouse.up();
  await page.click('[data-act=assinSalvar]');
  await expect(page.locator('.paper img[alt="Assinatura do cliente"]')).toBeVisible();
  await page.click('[data-act=avancar]');
  expect(await page.evaluate(i => db.cfg.catalogo[i].estoque, idx)).toBeLessThan(5);
});

test('agenda: marca horário, aviso na tela inicial e chegou vira orçamento', async ({ page }) => {
  await page.click('[data-tab=agenda]');
  await page.click('[data-act=agNovo]');
  await page.fill('#agNome', 'Maria Agenda');
  await page.fill('#agTel', '15999990000');
  await page.fill('#agPlaca', 'agd1b23');
  await page.fill('#agVeic', 'Uno 2010');
  await page.fill('#agServ', 'Troca de óleo');
  await page.click('[data-act=agSalvar]');
  await expect(page.locator('main')).toContainText('Maria Agenda');
  await page.click('[data-tab=os]');
  await page.click('[data-tab=agenda]');
  await page.click('.card:has-text("Maria Agenda") [data-act=agChegou]');
  await expect(page.locator('[data-f="novo.nome"]')).toHaveValue('Maria Agenda');
  await expect(page.locator('[data-f=relato]')).toHaveValue('Troca de óleo');
  await page.click('[data-act=addCat][data-n="0"]');
  await page.click('[data-act=salvarOS]');
  await expect(page.locator('.paper')).toContainText('AGD1B23');
  await page.click('[data-tab=agenda]');
  await expect(page.locator('.card:has-text("Maria Agenda")')).toContainText('Chegou');
  await expect(page.locator('.card:has-text("Maria Agenda") [data-act=abrirOS]')).toBeVisible();
});

test('primeiro acesso de oficina nova começa vazio e sem a logo da Levi', async ({ page }) => {
  await page.goto('/app/?nova=1');
  await expect(page.locator('h1#titulo, #titulo')).toContainText('Ajustes');
  const n = await page.evaluate(() => ({os: db.os.length, sem: db.cfg.semLogoPadrao}));
  expect(n.os).toBe(0);
  expect(n.sem).toBe(true);
  expect(page.url()).not.toContain('nova');
});

test('app de verdade começa vazio, com os dados da Levi e sem faixa de teste', async ({ page }) => {
  await page.goto('/app/?app=1');
  await expect(page.locator('#faixaTeste')).toBeHidden();
  const d = await page.evaluate(() => ({os: db.os.length, cli: db.clientes.length, nome: db.cfg.nome, tel: db.cfg.tel, demo: db.cfg.demo}));
  expect(d).toEqual({os: 0, cli: 0, nome: 'Auto Mecânica Levi', tel: '(15) 99766-0572', demo: false});
  await expect(page.locator('#logo')).toHaveAttribute('src', 'logo.png');
});

test('versão de teste tem exemplos, faixa de aviso e não mistura com o app de verdade', async ({ page }) => {
  await expect(page.locator('#faixaTeste')).toBeVisible();
  expect(await page.evaluate(() => [db.os.length > 0, Nuvem.ativo, TESTE])).toEqual([true, false, true]);
  await page.click('#fab');
  await page.selectOption('[data-f=carroId]', 'k1');
  await page.fill('[data-f=relato]', 'Só no teste');
  await page.click('[data-act=salvarOS]');
  await page.goto('/app/?app=1');
  expect(await page.evaluate(() => db.os.length)).toBe(0);
  await page.goto('/teste/');
  expect(await page.evaluate(() => db.os.some(o => o.relato === 'Só no teste'))).toBe(true);
});

test('quem abre o endereço do app sem ser da oficina vai para o site', async ({ page }) => {
  await page.goto('/app/');
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('body')).toContainText('Levi');
  expect(new URL(page.url()).pathname).toBe('/');
});
