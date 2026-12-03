/* =====================================================================
   Auto Mecânica Levi · interações do site
   - Conteúdo (serviços, telefone, horário, dicas) vem de dados.js
   - Nuvem e código da oficina vêm de config.js (o mesmo do app em /app)
   - Motor no scroll: GSAP + ScrollTrigger (vendor/), com versão estática
     para quem prefere menos movimento ou se o GSAP não carregar
   ===================================================================== */
(function () {
  'use strict';

  /* ---------------------------------------------------------------
     0. Utilidades e configuração
     --------------------------------------------------------------- */
  const S = window.SITE || {};
  const CFG = window.VAZ_CONFIG || {};
  const $ = (id) => document.getElementById(id);
  const $$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const soDig = (t) => String(t || '').replace(/\D/g, '');
  const reduzMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SIGLA = S.sigla || 'PED';
  const CURTO = S.curto || 'a oficina';
  const CURTO_M = CURTO.charAt(0).toUpperCase() + CURTO.slice(1);
  const CHAVE_LS = 'site-' + SIGLA.toLowerCase() + '-';   // mesmo prefixo do site anterior: pedidos antigos continuam aparecendo
  const NUVEM = (CFG.nuvemUrl || '').replace(/\/+$/, '');
  const CHAVE = CFG.nuvemChave || '';
  const ehUUID = (v) => /^[0-9a-f-]{36}$/i.test(v || '');

  const ler = (k, padrao) => { try { return JSON.parse(localStorage.getItem(k)) || padrao; } catch (e) { return padrao; } };
  const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* modo privado */ } };
  const hojeISO = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
  const dataBR = (iso) => (iso ? iso.split('-').reverse().join('/') : '');

  // WhatsApp: aplicativo no celular, WhatsApp Web no computador.
  const celular = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  function zap(texto, numero) {
    let n = soDig(numero || S.whatsapp || '5515997660572');
    if (n.length && n.length <= 11) n = '55' + n;
    const t = encodeURIComponent(texto || '');
    return celular ? 'https://wa.me/' + n + (t ? '?text=' + t : '') : 'https://web.whatsapp.com/send?phone=' + n + (t ? '&text=' + t : '');
  }

  // Endereço do app (pasta app/ deste mesmo site, a menos que config.js diga outro)
  const baseApp = (CFG.appUrl || new URL('app/', location.href.split('#')[0].split('?')[0]).href).replace(/\/?$/, '/');

  /* ---------------------------------------------------------------
     1. Cabeçalho: sólido ao rolar, menu mobile, link ativo
     --------------------------------------------------------------- */
  const topo = $('topo');
  const menu = $('menu');
  const botaoMenu = $('abrirMenu');

  function atualizarTopo() { topo.classList.toggle('solido', window.scrollY > 24 || menu.classList.contains('aberto')); }
  addEventListener('scroll', atualizarTopo, { passive: true });
  atualizarTopo();

  function abrirMenu(abrir) {
    menu.classList.toggle('aberto', abrir);
    botaoMenu.setAttribute('aria-expanded', String(abrir));
    botaoMenu.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
    atualizarTopo();
    if (abrir) { const primeiro = menu.querySelector('a'); if (primeiro) primeiro.focus(); }
  }
  botaoMenu.addEventListener('click', () => abrirMenu(!menu.classList.contains('aberto')));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) abrirMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('aberto')) { abrirMenu(false); botaoMenu.focus(); }
  });

  // Marca no menu a seção que está na tela
  const linksMenu = $$('a', menu);
  if ('IntersectionObserver' in window) {
    const secoes = ['inicio', 'servicos', 'motor', 'rastrear', 'sobre', 'agendar', 'contato'].map($).filter(Boolean);
    const obsMenu = new IntersectionObserver((entradas) => {
      entradas.forEach((en) => {
        if (!en.isIntersecting) return;
        linksMenu.forEach((a) => {
          const ativo = a.getAttribute('href') === '#' + en.target.id;
          a.classList.toggle('ativo', ativo);
          if (ativo) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secoes.forEach((s) => obsMenu.observe(s));
  }

  /* ---------------------------------------------------------------
     2. Entrada suave ao rolar (scroll reveal) com pequeno escalonamento
     --------------------------------------------------------------- */
  function observarRevelar(raiz = document) {
    const els = $$('[data-reveal]:not(.visivel)', raiz);
    if (reduzMovimento || !('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('visivel')); return; }
    const obs = new IntersectionObserver((entradas) => {
      entradas.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add('visivel');
        obs.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    els.forEach((el) => {
      const irmaos = el.parentElement ? $$(':scope > [data-reveal]', el.parentElement) : [];
      el.style.setProperty('--atraso', Math.min(irmaos.indexOf(el), 6) * 0.08 + 's');
      obs.observe(el);
    });
  }

  // Lista de diferenciais: os "checks" se desenham quando aparecem
  const checks = document.querySelector('.checks');
  if (checks && 'IntersectionObserver' in window) {
    const o = new IntersectionObserver((en) => { if (en[0].isIntersecting) { checks.classList.add('visivel'); o.disconnect(); } }, { threshold: 0.4 });
    o.observe(checks);
  } else if (checks) checks.classList.add('visivel');

  /* ---------------------------------------------------------------
     3. Hero: contadores animados e parallax sutil
     --------------------------------------------------------------- */
  const g = S.google || {};
  const nota = parseFloat(String(g.nota || '').replace(',', '.'));
  if (nota) $('numNota').dataset.alvo = nota;
  if (g.total) $('numAval').dataset.alvo = g.total;
  $('numServ').dataset.alvo = (S.servicos || []).length || 6;

  function formatar(v, casas) { return v.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas }); }
  function animarContador(el) {
    const alvo = parseFloat(el.dataset.alvo) || 0, casas = parseInt(el.dataset.casas || '0', 10);
    if (reduzMovimento) { el.textContent = formatar(alvo, casas); return; }
    const dur = 1800, t0 = performance.now();
    const passo = (t) => {
      const k = Math.min(1, (t - t0) / dur), eased = 1 - Math.pow(2, -10 * k);   // easeOutExpo
      el.textContent = formatar(k === 1 ? alvo : alvo * eased, casas);
      if (k < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }
  const contadores = $$('.contador');
  if ('IntersectionObserver' in window) {
    const oc = new IntersectionObserver((en) => {
      en.forEach((e) => { if (e.isIntersecting) { animarContador(e.target); oc.unobserve(e.target); } });
    }, { threshold: 0.6 });
    contadores.forEach((c) => { c.textContent = '0'; oc.observe(c); });
  }

  // Parallax: camadas do fundo do hero andam em velocidades diferentes
  const camadas = $$('[data-parallax]');
  if (!reduzMovimento && camadas.length) {
    let mx = 0, my = 0, pedido = false;
    const aplicar = () => {
      pedido = false;
      const y = Math.min(window.scrollY, window.innerHeight);
      camadas.forEach((c) => {
        const f = parseFloat(c.dataset.parallax);
        c.style.transform = `translate3d(${mx * f * 40}px, ${y * f + my * f * 30}px, 0)`;
      });
    };
    const agendar = () => { if (!pedido) { pedido = true; requestAnimationFrame(aplicar); } };
    addEventListener('scroll', agendar, { passive: true });
    $('inicio').addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; agendar(); });
  }

  /* ---------------------------------------------------------------
     4. Serviços: grade de especialidades (de dados.js) e brilho nos cards
     --------------------------------------------------------------- */
  const servicos = S.servicos || [];
  $('gradeServicos').innerHTML = servicos.map((s) => `
    <li data-reveal>
      <button class="servico" type="button" data-agendar="${esc(s.nome)}">
        <span class="servico__ico" aria-hidden="true"><svg><use href="#s-${esc(s.icone)}"/></svg></span>
        <span>
          <h4>${esc(s.nome)}</h4>
          <p>${esc(s.texto)}</p>
          <span class="servico__acao">${s.preco ? 'A partir de R$ ' + esc(s.preco) : 'Orçamento grátis'} · Agendar <svg aria-hidden="true"><use href="#i-seta"/></svg></span>
        </span>
      </button>
    </li>`).join('');

  // Luz que segue o mouse nos cards grandes
  $$('.card-grande').forEach((c) => c.addEventListener('pointermove', (e) => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }));

  /* ---------------------------------------------------------------
     5. Motor no scroll (GSAP + ScrollTrigger)
        - Sem fotos (motor.frames = 0): monta o motor em SVG peça por peça
        - Com fotos (motor.frames = 30): desenha a sequência num canvas
     --------------------------------------------------------------- */
  function iniciarMotor() {
    const secao = $('motor');
    const etapas = $$('#motorEtapas li');
    const N = etapas.length;
    const barra = $('motorBarra');
    const num = $('motorNum');
    let etapaAtual = -1;

    function marcarEtapa(i) {
      i = Math.max(0, Math.min(N - 1, i));
      if (i === etapaAtual) return;
      etapaAtual = i;
      etapas.forEach((li, n) => li.classList.toggle('ativa', n === i));
      num.textContent = String(i + 1).padStart(2, '0');
    }
    function progresso(p) {
      barra.style.setProperty('--prog', p.toFixed(4));
      secao.classList.toggle('montado', p > 0.97);
    }

    // Versão estática: movimento reduzido ou GSAP indisponível
    if (reduzMovimento || !window.gsap || !window.ScrollTrigger) {
      secao.classList.add('estatico', 'montado');
      return;
    }
    gsap.registerPlugin(ScrollTrigger);
    marcarEtapa(0);
    progresso(0);

    const frames = (S.motor && parseInt(S.motor.frames, 10)) || 0;
    if (frames > 0) return motorCanvas(frames, secao, marcarEtapa, progresso, N);

    // --- Linha do tempo da montagem (cada etapa = 1 unidade de tempo) ---
    const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out', duration: 1 } });
    const inicioEtapa = [];
    const etapa = (fn) => { inicioEtapa.push(tl.duration()); fn(); };

    etapa(() => tl.from('#p-bloco', { opacity: 0, scale: 0.82, y: 60, transformOrigin: '50% 50%', ease: 'expo.out' }));
    etapa(() => tl.from('#p-vira', { x: -560, opacity: 0, rotation: -6, transformOrigin: '50% 50%' }));
    etapa(() => tl.from('#p-pistoes .pistao', { y: -460, opacity: 0, stagger: 0.14, duration: 0.75, ease: 'back.out(1.4)' }));
    etapa(() => tl.from('#p-carter', { y: 240, opacity: 0, ease: 'back.out(1.2)' }));
    etapa(() => tl.from('#p-junta', { y: -300, opacity: 0, scaleX: 1.25, transformOrigin: '50% 50%' }));
    etapa(() => tl.from('#p-cabecote', { y: -380, opacity: 0, ease: 'expo.out' }));
    etapa(() => tl.from('#p-comando', { x: 680, opacity: 0, rotation: 4, transformOrigin: '50% 50%' }));
    etapa(() => tl.from('#p-correia', { x: -420, opacity: 0, rotation: -25, svgOrigin: '160 310' }));
    etapa(() => tl
      .from('#p-tampa', { y: -420, opacity: 0, rotation: 5, transformOrigin: '50% 50%', ease: 'back.out(1.1)' })
      .from('#p-tampa .m-bobinas > g', { y: -120, opacity: 0, stagger: 0.08, duration: 0.5 }, '-=0.35'));
    etapa(() => tl
      .from('#p-final .m-coletor', { x: 340, opacity: 0 })
      .from('#p-final .m-alternador', { x: -300, opacity: 0, rotation: -240, svgOrigin: '78 322' }, '<')
      .from('#p-final .m-filtro', { x: 260, y: 80, opacity: 0, rotation: 120, transformOrigin: '50% 50%' }, '<'));
    // Fecho: chão e aura acendem, e uma pausa no fim para o motor "ligar"
    tl.to('.m-chao', { opacity: 1, scaleX: 1.08, transformOrigin: '50% 50%', duration: 0.8 })
      .to('.m-aura', { opacity: 0.12, duration: 0.8 }, '<')
      .to({}, { duration: 0.8 });
    gsap.set('.m-chao', { opacity: 0.35 });

    const total = tl.duration();
    ScrollTrigger.create({
      trigger: secao,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1,                       // a animação segue a rolagem com 1s de suavização
      animation: tl,
      onUpdate: (self) => {
        progresso(self.progress);
        const t = self.progress * total;
        let i = 0;
        while (i + 1 < inicioEtapa.length && t >= inicioEtapa[i + 1] - 0.15) i++;
        marcarEtapa(i);
      }
    });
  }

  // Sequência de fotos num canvas (opcional). Pré-carrega, desenha "cover" e acompanha a rolagem.
  function motorCanvas(n, secao, marcarEtapa, progresso, N) {
    const cfg = S.motor || {};
    const canvas = $('motorCanvas');
    const ctx = canvas.getContext('2d');
    const imgs = [];
    let atual = 0;
    $('motorSvg').hidden = true;
    canvas.hidden = false;

    for (let i = 1; i <= n; i++) {
      const im = new Image();
      im.decoding = 'async';
      im.src = (cfg.pasta || 'img/motor/') + (cfg.prefixo || 'motor-') + String(i).padStart(3, '0') + (cfg.extensao || '.webp');
      if (i === 1) im.onload = () => desenharQuadro(0);
      imgs.push(im);
    }
    function ajustar() {
      const r = canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
      desenharQuadro(atual);
    }
    // Desenha o quadro i ocupando o canvas sem distorcer (contain, centralizado)
    function desenharQuadro(i) {
      atual = i;
      const im = imgs[i];
      if (!im || !im.complete || !im.naturalWidth) return;
      const k = Math.min(canvas.width / im.naturalWidth, canvas.height / im.naturalHeight);
      const w = im.naturalWidth * k, h = im.naturalHeight * k;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(im, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
    }
    addEventListener('resize', ajustar);
    ajustar();
    ScrollTrigger.create({
      trigger: secao, start: 'top top', end: 'bottom bottom', scrub: 1,
      onUpdate: (self) => {
        const p = self.progress;
        progresso(p);
        marcarEtapa(Math.floor(p * N * 0.999));
        const q = Math.round(p * (n - 1));
        if (q !== atual) requestAnimationFrame(() => desenharQuadro(q));
      }
    });
  }

  /* ---------------------------------------------------------------
     6. Rastreamento do veículo
        Dados reais: o link de acompanhamento que o app da oficina gera
        (/app/acompanhar/?t=...). A nuvem responde pela função rastreio_ver.
        Demonstração: simula o mecânico avançando as etapas.
     --------------------------------------------------------------- */
  const PASSOS = [
    { k: 'orcamento', t: 'Recepção e diagnóstico', d: 'Carro recebido. O mecânico avalia e monta o orçamento.', ico: 'i-prancheta' },
    { k: 'aprovado', t: 'Orçamento aprovado', d: 'Serviço autorizado. Peças separadas e carro na fila.', ico: 'i-escudo' },
    { k: 'andamento', t: 'Em manutenção', d: 'Mãos à obra: o mecânico está no seu carro.', ico: 'i-chave' },
    { k: 'pronto', t: 'Pronto para retirar', d: 'Serviço concluído e testado. Pode vir buscar!', ico: 'i-chave-carro' },
    { k: 'entregue', t: 'Entregue', d: 'Carro entregue. Obrigado pela confiança!', ico: 'i-bandeira' }
  ];
  const trilho = $('trilho');
  const listaEtapas = $('trilhoEtapas');
  listaEtapas.innerHTML = PASSOS.map((p, n) => `
    <li class="etapa${n >= 3 ? ' final' : ''}" data-etapa="${p.k}" data-estado="pendente">
      <span class="etapa__ico" aria-hidden="true"><svg class="ico-base"><use href="#${p.ico}"/></svg><svg class="ico-ok"><use href="#i-check"/></svg></span>
      <span><b>${p.t}</b><small></small><span class="sr etapa__sr"></span></span>
    </li>`).join('');

  // A pista liga o centro do primeiro ícone ao centro do último (funciona na vertical e na horizontal)
  function alinharPista() {
    if ($('rastCard').hidden) return;
    const icones = $$('.etapa__ico', listaEtapas);
    const base = trilho.getBoundingClientRect();
    const a = icones[0].getBoundingClientRect(), b = icones[icones.length - 1].getBoundingClientRect();
    const ax = a.left + a.width / 2 - base.left, ay = a.top + a.height / 2 - base.top;
    const bx = b.left + b.width / 2 - base.left, by = b.top + b.height / 2 - base.top;
    const pista = trilho.querySelector('.trilho__pista');
    const vertical = Math.abs(bx - ax) < Math.abs(by - ay);
    Object.assign(pista.style, vertical
      ? { left: '10px', top: ay + 'px', width: '4px', height: (by - ay) + 'px', right: 'auto', bottom: 'auto' }
      : { left: ax + 'px', top: (ay - 2) + 'px', width: (bx - ax) + 'px', height: '4px', right: 'auto', bottom: 'auto' });
    trilho.classList.toggle('vertical', vertical);
  }
  addEventListener('resize', alinharPista);

  let estadoAnterior = -1;
  let timerRast = null;
  let timerDemo = null;

  function telaRast(qual) {
    $('rastCarregando').hidden = qual !== 'carregando';
    $('rastErro').hidden = qual !== 'erro';
    $('rastCard').hidden = qual !== 'card';
    $('rastArea').setAttribute('aria-busy', String(qual === 'carregando'));
  }
  function anunciar(t) { const a = $('rastAnuncio'); a.textContent = ''; setTimeout(() => { a.textContent = t; }, 60); }
  function erroRast(t) { $('rastErro').textContent = t; telaRast('erro'); }

  // Mostra os dados no cartão e anima o carro até a etapa atual
  function mostrarRast(d) {
    const i = Math.max(0, PASSOS.findIndex((p) => p.k === d.status));
    $('rastNum').textContent = (d.demo ? 'Demonstração · ' : '') + 'Serviço nº ' + (d.num || '');
    $('rastVeiculo').textContent = d.veiculo || 'Seu carro';
    const placa = $('rastPlaca');
    placa.hidden = !d.placa;
    placa.querySelector('b').textContent = d.placa || '';
    $('rastStatusTxt').textContent = PASSOS[i].t;
    $('rastStatus').classList.toggle('ok', i >= 3);
    const aviso = $('rastAviso');
    aviso.hidden = !d.peca;
    aviso.textContent = d.peca ? 'Aguardando peça: ' + d.peca.desc + (d.peca.previsao ? ', previsão de chegada ' + d.peca.previsao : '') + '.' : '';
    $('rastAtualizado').textContent = d.atualizado ? 'Atualizado em ' + d.atualizado + '. Esta tela se atualiza sozinha.' : '';
    $('rastZap').href = zap('Olá! Sobre o meu ' + (d.veiculo || 'carro') + (d.placa ? ' (placa ' + d.placa + ')' : '') + ': ', d.tel);

    $$('.etapa', listaEtapas).forEach((li, n) => {
      const estado = n < i ? 'feito' : n === i ? 'agora' : 'pendente';
      li.dataset.estado = estado;
      li.querySelector('small').textContent = n === i ? PASSOS[n].d : '';
      li.querySelector('.etapa__sr').textContent = estado === 'feito' ? ' (concluída)' : estado === 'agora' ? ' (etapa atual)' : ' (a fazer)';
      if (estado === 'agora') li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });

    telaRast('card');
    alinharPista();
    // o carro anda pela pista; para de "chacoalhar" quando chega
    trilho.classList.remove('parado');
    trilho.style.setProperty('--p', String(i / (PASSOS.length - 1)));
    clearTimeout(trilho._parar);
    trilho._parar = setTimeout(() => trilho.classList.add('parado'), reduzMovimento ? 0 : 1500);

    if (i !== estadoAnterior) anunciar('Situação do ' + (d.veiculo || 'carro') + ': ' + PASSOS[i].t + '. ' + PASSOS[i].d + (d.peca ? ' Aguardando peça.' : ''));
    estadoAnterior = i;
  }

  // Aceita o link inteiro (…/acompanhar/?t=XXXX) ou só o código
  function extrairToken(texto) {
    texto = String(texto || '').trim();
    const m = texto.match(/[?&]t=([A-Za-z0-9_-]{24,64})/);
    if (m) return m[1];
    return /^[A-Za-z0-9_-]{24,64}$/.test(texto) ? texto : '';
  }

  async function buscarRast(token, silencioso) {
    if (!NUVEM || !CHAVE) return erroRast('O acompanhamento online ainda não está ligado. Fale com a oficina pelo WhatsApp.');
    if (!silencioso) { telaRast('carregando'); estadoAnterior = -1; }
    const espera = silencioso ? Promise.resolve() : new Promise((r) => setTimeout(r, 700)); // tempo mínimo para o carregamento não "piscar"
    try {
      const [resp] = await Promise.all([
        fetch(NUVEM + '/rest/v1/rpc/rastreio_ver', { method: 'POST', headers: { apikey: CHAVE, 'Content-Type': 'application/json' }, body: JSON.stringify({ t: token }) }),
        espera
      ]);
      if (!resp.ok) throw new Error('Erro ' + resp.status);
      const reg = (await resp.json())[0];
      if (!reg) { if (!silencioso) erroRast('Não encontramos este carro. Confira o link ou peça um novo à oficina.'); return; }
      const d = reg.dados || {};
      mostrarRast({
        num: d.num, veiculo: d.veiculo, placa: d.placa, status: d.status, peca: d.peca, tel: reg.oficina_tel,
        atualizado: new Date(reg.atualizado_em).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
      });
    } catch (e) {
      if (!silencioso) erroRast('Não foi possível consultar agora. Verifique a internet e tente de novo.');
    }
  }

  function pararRast() { clearInterval(timerRast); clearTimeout(timerDemo); timerRast = null; }

  function acompanhar(token) {
    pararRast();
    buscarRast(token, false);
    // atualiza a cada 30 s enquanto a página estiver aberta e visível
    timerRast = setInterval(() => { if (document.visibilityState === 'visible') buscarRast(token, true); }, 30000);
  }

  // Demonstração: o "mecânico" avança as etapas sozinho
  function demonstracao() {
    pararRast();
    telaRast('carregando');
    estadoAnterior = -1;
    const roteiro = [
      { status: 'orcamento' }, { status: 'aprovado' },
      { status: 'andamento', peca: { desc: 'Pastilha de freio dianteira', previsao: 'hoje à tarde' } },
      { status: 'andamento' }, { status: 'pronto' }
    ];
    let n = 0;
    const passo = () => {
      const agora = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      mostrarRast(Object.assign({ demo: true, num: '0042', veiculo: 'VW Gol 1.0 2015', placa: 'ABC1D23', atualizado: 'hoje, ' + agora }, roteiro[n]));
      n++;
      if (n < roteiro.length) timerDemo = setTimeout(passo, reduzMovimento ? 2500 : 3200);
    };
    timerDemo = setTimeout(passo, 900);
  }

  $('rastForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = $('rastCodigo').value.trim();
    if (/^demo$/i.test(v)) return demonstracao();
    const token = extrairToken(v);
    if (!token) { erroRast('Cole o link de acompanhamento que a oficina mandou no WhatsApp (ou o código que vem depois de "t=").'); $('rastCodigo').focus(); return; }
    acompanhar(token);
  });
  $('rastDemo').addEventListener('click', demonstracao);
  // Link direto: site/?t=CODIGO#rastrear abre o acompanhamento
  const tokenUrl = extrairToken(location.search);
  if (tokenUrl) { $('rastCodigo').value = tokenUrl; acompanhar(tokenUrl); }

  /* ---------------------------------------------------------------
     7. Sobre, avaliações, dicas, horário (relógio) e mapa
     --------------------------------------------------------------- */
  if (g.nota) $('seloNota').textContent = g.nota;
  if (g.total) $('seloTotal').textContent = g.total + ' avaliações no Google';
  if (S.mapa) { $('verAvaliacoes').href = S.mapa; $('endereco').href = S.mapa; $('endereco2').href = S.mapa; }
  if (S.endereco) { $('endereco').textContent = S.endereco; $('endereco2').querySelector('span').textContent = S.endereco; }

  // Depoimentos: só os reais, cadastrados em dados.js
  const dep = S.depoimentos || [];
  if (dep.length) {
    const box = $('depoimentos');
    box.hidden = false;
    box.innerHTML = dep.slice(0, 3).map((d) => {
      const n = Math.max(1, Math.min(5, Math.round(d.estrelas || 5)));
      return `<figure class="depoimento" data-reveal><span class="estrelas" role="img" aria-label="${n} de 5 estrelas">${'★'.repeat(n)}</span>
        <blockquote>“${esc(d.texto)}”</blockquote><figcaption>${esc(d.nome)}<span>${esc(d.cidade || '')}</span></figcaption></figure>`;
    }).join('');
  }

  // Dicas (abre e fecha com teclado: <details>)
  $('listaDicas').innerHTML = (S.dicas || []).map((d) => `
    <details><summary><b>${esc(d.titulo)}</b><small>${esc(d.resumo || '')}</small></summary><p>${esc(d.texto)}</p></details>`).join('');

  // Horário + relógio de ponteiros em tempo real
  if (S.horario && S.horario.length) $('horario').innerHTML = S.horario.map((l) => '<li>' + esc(l) + '</li>').join('');
  const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  function relogio() {
    const a = new Date(), h = a.getHours(), m = a.getMinutes(), s = a.getSeconds();
    $('ponteiroH').setAttribute('transform', `rotate(${(h % 12) * 30 + m * 0.5} 50 50)`);
    $('ponteiroM').setAttribute('transform', `rotate(${m * 6 + s * 0.1} 50 50)`);
    $('ponteiroS').setAttribute('transform', `rotate(${s * 6} 50 50)`);
    $('agoraTxt').textContent = 'Agora: ' + DIAS[a.getDay()] + ', ' + String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
  }
  relogio();
  setInterval(relogio, 1000);

  // Mapa: só carrega o Google Maps quando a pessoa pede (mais leve e mais privado)
  const L = S.local || {};
  if (L.lat && L.lng) $('rota').href = 'https://www.google.com/maps/dir/?api=1&destination=' + L.lat + ',' + L.lng;
  $('carregarMapa').addEventListener('click', () => {
    const q = L.lat && L.lng ? L.lat + ',' + L.lng : encodeURIComponent(S.endereco || S.nome || '');
    $('mapa').innerHTML = `<iframe title="Mapa: ${esc(S.nome || 'oficina')}" src="https://maps.google.com/maps?q=${q}&z=16&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>`;
  });

  /* ---------------------------------------------------------------
     8. Agendamento com validação em tempo real
        Com a nuvem ligada (config.js com o código da oficina), o pedido
        cai direto no app. Sem ela, sai pronto no WhatsApp.
     --------------------------------------------------------------- */
  const form = $('formAgendar');
  const direto = !!(NUVEM && CHAVE && ehUUID(CFG.pedidoOficina));
  const selServ = $('agServ');
  selServ.insertAdjacentHTML('beforeend', servicos.map((s) => `<option>${esc(s.nome)}</option>`).join('') + '<option>Outro / não sei qual é o defeito</option>');
  $('agData').min = hojeISO();

  // Máscara do telefone: (15) 99999-9999
  $('agTel').addEventListener('input', function () {
    const d = soDig(this.value).slice(0, 11);
    this.value = d.length > 10 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length > 6 ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}` : d.length > 2 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : d;
  });
  $('agPlaca').addEventListener('input', function () { this.value = this.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 7); });

  // Regras de cada campo: devolvem a mensagem de erro ou ''
  const regras = {
    agNome: (v) => (v.trim().length < 2 ? 'Digite seu nome.' : ''),
    agTel: (v) => { const n = soDig(v).length; return n < 10 || n > 11 ? 'Digite o WhatsApp com DDD, por exemplo (15) 99999-9999.' : ''; },
    agPlaca: (v) => (v && !/^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(v) ? 'Placa no formato ABC1234 ou ABC1D23 (ou deixe em branco).' : ''),
    agServ: (v) => (!v ? 'Escolha o serviço.' : ''),
    agData: (v) => {
      if (!v) return '';
      if (v < hojeISO()) return 'Escolha uma data a partir de hoje.';
      if (new Date(v + 'T12:00:00').getDay() === 0) return 'Aos domingos a oficina fica fechada. Escolha outro dia.';
      return '';
    }
  };
  function validar(id) {
    const el = $(id), msg = regras[id](el.value), campo = el.closest('.campo');
    $(id + 'Erro').textContent = msg;
    el.setAttribute('aria-invalid', String(!!msg));
    campo.classList.toggle('invalido', !!msg);
    campo.classList.toggle('valido', !msg && !!el.value);
    return !msg;
  }
  Object.keys(regras).forEach((id) => {
    const el = $(id);
    el.addEventListener('blur', () => { el.dataset.tocado = '1'; validar(id); });
    el.addEventListener(el.tagName === 'SELECT' || el.type === 'date' ? 'change' : 'input', () => { if (el.dataset.tocado) validar(id); });
  });

  // Botões "Agendar" espalhados pelo site: escolhem o serviço e levam ao formulário
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-agendar]');
    if (!b) return;
    e.preventDefault();
    mostrarForm();
    const nome = b.getAttribute('data-agendar');
    if (nome) {
      const op = Array.from(selServ.options).find((o) => o.text === nome);
      selServ.value = op ? op.text : 'Outro / não sei qual é o defeito';
      if (!op) $('agDetalhe').value = nome;
      selServ.dataset.tocado = '1';
      validar('agServ');
    }
    $('agendar').scrollIntoView({ behavior: reduzMovimento ? 'auto' : 'smooth', block: 'start' });
    const c = ler(CHAVE_LS + 'cliente', {});
    setTimeout(() => (c.nome ? $('agData') : $('agNome')).focus({ preventScroll: true }), reduzMovimento ? 0 : 700);
  });

  // Dados salvos deste aparelho (para o cliente não digitar de novo)
  const cliente = ler(CHAVE_LS + 'cliente', {});
  $('agNome').value = cliente.nome || '';
  $('agTel').value = cliente.tel || '';
  $('agVeic').value = cliente.veiculo || '';
  $('agPlaca').value = cliente.placa || '';

  function novoCodigo() {
    const a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', r = new Uint8Array(4);
    crypto.getRandomValues(r);
    return SIGLA + '-' + Array.from(r, (x) => a[x % a.length]).join('');
  }
  function listarPedidos() {
    const l = ler(CHAVE_LS + 'pedidos', []);
    $('meusPedidos').hidden = !l.length;
    $('listaPedidos').innerHTML = l.map((p) => `<div class="pedido-item"><div><b>${esc(p.codigo)}</b><br><span>${esc(p.servico)}</span></div><span>${esc(p.quando)}</span></div>`).join('');
    return l;
  }
  listarPedidos();
  $('meusPedidos').addEventListener('click', function () {
    const box = $('listaPedidos');
    box.hidden = !box.hidden;
    this.textContent = box.hidden ? 'Ver meus pedidos' : 'Esconder meus pedidos';
    this.setAttribute('aria-expanded', String(!box.hidden));
  });
  function mostrarForm() { form.hidden = false; $('agOk').hidden = true; }
  $('agNovo').addEventListener('click', () => { mostrarForm(); selServ.value = ''; $('agDetalhe').value = ''; $('agData').value = ''; $('agNome').focus(); });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    $('agErro').textContent = '';
    if ($('agSite').value) return;                       // armadilha para robôs
    const ids = Object.keys(regras);
    ids.forEach((id) => { $(id).dataset.tocado = '1'; });
    const invalidos = ids.filter((id) => !validar(id));
    if (invalidos.length) { $(invalidos[0]).focus(); return; }

    const v = (id) => $(id).value.trim();
    const nome = v('agNome'), tel = v('agTel'), veiculo = v('agVeic'), placa = v('agPlaca');
    const serv = v('agServ'), detalhe = v('agDetalhe'), data = v('agData'), periodo = v('agPeriodo');
    const codigo = novoCodigo();
    const problema = serv + (detalhe ? ' · ' + detalhe : '');
    const pref = (data ? dataBR(data) : 'Quando puder') + ' · ' + periodo + ' · Pedido ' + codigo;
    const resumo = 'Olá! Quero agendar pelo site.\nPedido: ' + codigo + '\nNome: ' + nome + '\n' + (veiculo ? 'Carro: ' + veiculo + '\n' : '') + (placa ? 'Placa: ' + placa + '\n' : '') +
      'Serviço: ' + problema + '\nDia: ' + (data ? dataBR(data) : 'quando puder') + ' (' + periodo.toLowerCase() + ')';
    gravar(CHAVE_LS + 'cliente', { nome, tel, veiculo, placa });

    const concluir = (peloZap) => {
      const l = ler(CHAVE_LS + 'pedidos', []);
      l.unshift({ codigo, servico: problema.slice(0, 60), quando: data ? dataBR(data) : 'a combinar' });
      gravar(CHAVE_LS + 'pedidos', l.slice(0, 10));
      listarPedidos();
      $('agCodigo').textContent = codigo;
      $('agOkTxt').textContent = peloZap
        ? 'Abrimos o WhatsApp com o pedido pronto: é só tocar em enviar. ' + CURTO_M + ' responde confirmando o horário.'
        : CURTO_M + ' recebeu e vai chamar você no WhatsApp para confirmar o horário.';
      $('agZap').href = zap(peloZap ? resumo : 'Olá! Acabei de fazer o pedido ' + codigo + ' pelo site.');
      $('agZap').querySelector('span').textContent = peloZap ? 'Abrir o WhatsApp de novo' : 'Falar agora no WhatsApp';
      form.hidden = true;
      $('agOk').hidden = false;
      $('agOk').focus();
    };

    if (!direto) { window.open(zap(resumo), '_blank', 'noopener'); return concluir(true); }
    const b = $('agEnviar');
    b.disabled = true;
    b.firstChild.textContent = 'Enviando… ';
    try {
      const r = await fetch(NUVEM + '/rest/v1/pedidos', {
        method: 'POST', headers: { apikey: CHAVE, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({ oficina_id: CFG.pedidoOficina, nome, telefone: tel, placa: placa || null, veiculo: veiculo || null, problema: problema.slice(0, 900), preferencia: pref.slice(0, 80) })
      });
      if (!r.ok) throw new Error(await r.text());
      concluir(false);
    } catch (er) {
      if (/muitos pedidos/i.test(er.message)) { $('agErro').textContent = 'Muitos pedidos deste aparelho agora. Tente mais tarde ou chame no WhatsApp.'; return; }
      window.open(zap(resumo), '_blank', 'noopener');    // sem internet ou nuvem fora: manda pelo WhatsApp
      concluir(true);
    } finally {
      b.disabled = false;
      b.firstChild.textContent = 'Enviar pedido ';
    }
  });

  /* ---------------------------------------------------------------
     9. Rodapé, contatos e links do app
     --------------------------------------------------------------- */
  if (S.telefone) {
    const telHref = 'tel:+55' + soDig(S.telefone);
    $('tel').textContent = S.telefone; $('tel').href = telHref;
    $('foneTopo').href = telHref;
    $('foneTopo').setAttribute('aria-label', 'Ligar para a oficina: ' + S.telefone);
    $('foneTopo').querySelector('.fone-txt').textContent = S.telefone;
  }
  if (S.slogan) $('slogan').textContent = S.slogan;
  const nomesRedes = { instagram: 'Instagram', facebook: 'Facebook', tiktok: 'TikTok', youtube: 'YouTube' }, redes = S.redes || {};
  $('redes').innerHTML = Object.keys(nomesRedes).filter((k) => redes[k]).map((k) =>
    `<a href="${esc(redes[k])}" target="_blank" rel="noopener" aria-label="${nomesRedes[k]}"><svg aria-hidden="true"><use href="#r-${k}"/></svg></a>`).join('');
  $('ano').textContent = new Date().getFullYear();
  $('abrirApp').href = baseApp + '?app=1';
  $$('.linkApp').forEach((a) => { a.href = baseApp + a.getAttribute('data-caminho'); });
  $$('[data-zap]').forEach((a) => { a.href = zap(a.getAttribute('data-zap')); });

  /* ---------------------------------------------------------------
     10. Começo: revela as seções e liga o motor
     --------------------------------------------------------------- */
  observarRevelar();
  iniciarMotor();
  // Fontes carregadas mudam alturas: recalcula as posições do ScrollTrigger
  if (document.fonts && window.ScrollTrigger) document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
