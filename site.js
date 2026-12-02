/* Site da oficina: monta os serviços e avaliações a partir de dados.js,
   menu do celular, busca de serviço, links do WhatsApp e menu ativo conforme a rolagem. */
(function () {
  'use strict';
  var S = window.SITE || {}, CFG = window.VAZ_CONFIG || {};
  var $ = function (id) { return document.getElementById(id); };
  var SIGLA = S.sigla || 'PED', CURTO = S.curto || 'a oficina', CURTO_M = CURTO.charAt(0).toUpperCase() + CURTO.slice(1);
  var CHAVE_LS = 'site-' + SIGLA.toLowerCase() + '-';
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); };

  // WhatsApp: aplicativo no celular, WhatsApp Web no computador.
  var celular = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  function zap(texto) {
    var n = S.whatsapp || '5515997737770', t = encodeURIComponent(texto || '');
    return celular ? 'https://wa.me/' + n + (t ? '?text=' + t : '') : 'https://web.whatsapp.com/send?phone=' + n + (t ? '&text=' + t : '');
  }
  // Com o código da oficina no config.js, "Agendar" abre a página de pedido (cai direto no app da oficina).
  var dom = (CFG.dominio || '').replace(/^www\./, ''), naRaiz = dom && location.hostname.replace(/^www\./, '') === dom;
  var baseApp = (CFG.appUrl || new URL('app/', location.href.split('#')[0].split('?')[0]).href).replace(/\/?$/, '/');
  var pedido = /^[0-9a-f-]{36}$/i.test(CFG.pedidoOficina || '') ? baseApp + 'pedido/?o=' + CFG.pedidoOficina : '';
  function agendar(servico) { return pedido || zap('Olá! Vim pelo site e quero agendar' + (servico ? ': ' + servico : ' um serviço') + '.'); }

  // Serviços
  var servicos = S.servicos || [];
  function arte(s) {
    return '<div class="arte">' + (s.foto ? '<img src="' + esc(s.foto) + '" alt="" loading="lazy">' : '<svg aria-hidden="true"><use href="#s-' + esc(s.icone) + '"/></svg>') + '</div>';
  }
  function desenharServicos(filtro) {
    var f = (filtro || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    var lista = servicos.filter(function (s) { return !f || (s.nome + ' ' + s.texto).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').indexOf(f) >= 0; });
    var aviso = $('buscaAviso');
    if (f) { aviso.hidden = false; aviso.innerHTML = lista.length ? lista.length + ' serviço(s) para "' + esc(filtro) + '". <a href="#" id="limparBusca">Ver todos</a>' : 'Não achamos "' + esc(filtro) + '" na lista, mas pergunte: fazemos muitos outros serviços. <a href="' + esc(agendar(filtro)) + '" target="_blank" rel="noopener">Perguntar no WhatsApp</a> · <a href="#" id="limparBusca">Ver todos</a>'; }
    else aviso.hidden = true;
    $('gradeServicos').innerHTML = lista.map(function (s) {
      return '<a class="cartao" href="#agendar" data-agendar="' + esc(s.nome) + '">' + arte(s) +
        '<div class="cartao__txt"><h3>' + esc(s.nome) + '</h3><p>' + esc(s.texto) + '</p><div class="cartao__seta"><span aria-hidden="true"><svg><use href="#i-seta"/></svg></span></div></div></a>';
    }).join('');
  }
  desenharServicos('');
  $('buscaAviso').addEventListener('click', function (e) { if (e.target.id === 'limparBusca') { e.preventDefault(); $('buscaCampo').value = ''; desenharServicos(''); } });

  $('gradeDestaques').innerHTML = servicos.filter(function (s) { return s.destaque; }).slice(0, 4).map(function (s) {
    var preco = s.preco ? '<small>A partir de</small>R$ ' + esc(s.preco) : '<small>Sem compromisso</small>Orçamento grátis';
    return '<article class="destaque">' + arte(s) + '<div class="destaque__txt"><h3>' + esc(s.nome) + '</h3><p>' + esc(s.texto) + '</p>' +
      '<div class="preco">' + preco + '</div><a class="btn btn--vermelho" href="#agendar" data-agendar="' + esc(s.nome) + '">Agendar Agora</a></div></article>';
  }).join('');

  // Avaliações: só as reais, de dados.js. Sem nenhuma, mostra a nota do Google.
  var dep = S.depoimentos || [], g = S.google || {};
  var estrelas = function (n) { n = Math.max(0, Math.min(5, Math.round(n || 5))); return '<span class="estrelas" aria-label="' + n + ' de 5 estrelas">' + '★★★★★'.slice(0, n) + '<span style="opacity:.3">' + '★★★★★'.slice(n) + '</span></span>'; };
  if (dep.length) {
    $('gradeDepoimentos').innerHTML = dep.slice(0, 3).map(function (d) {
      return '<figure class="depoimento">' + estrelas(d.estrelas) + '<blockquote>"' + esc(d.texto) + '"</blockquote><figcaption><span class="avatar" aria-hidden="true">' + esc((d.nome || '?').charAt(0)) + '</span><div><b>' + esc(d.nome) + '</b><span>' + esc(d.cidade || '') + '</span></div></figcaption></figure>';
    }).join('');
  } else {
    $('maisAvaliacoes').hidden = true;
    $('gradeDepoimentos').innerHTML = '<div class="nota-google"><div class="nota-google__num">' + esc(g.nota || '') + '</div><div>' + estrelas(5) +
      '<h3 style="margin-top:8px">Nota dos clientes no Google</h3><p>' + (g.total ? esc(g.total) + ' avaliações até agora. ' : '') + 'Leia o que dizem e, se já é cliente, conte como foi o seu atendimento.</p></div>' +
      '<div class="btns"><a class="btn btn--amarelo" href="' + esc(S.mapa) + '" target="_blank" rel="noopener">Ver Avaliações <svg><use href="#i-seta"/></svg></a></div></div>';
  }

  // Contato e redes
  if (S.telefone) $('tel').textContent = S.telefone;
  if (S.endereco) $('endereco').textContent = S.endereco;
  if (S.mapa) $('endereco').href = S.mapa;
  if (S.horario) $('horario').innerHTML = S.horario.map(esc).join('<br>');
  if (S.slogan) $('slogan').textContent = S.slogan;
  var nomes = {instagram: 'Instagram', facebook: 'Facebook', tiktok: 'TikTok', youtube: 'YouTube'}, r = S.redes || {};
  $('redes').innerHTML = Object.keys(nomes).filter(function (k) { return r[k]; }).map(function (k) {
    return '<a href="' + esc(r[k]) + '" target="_blank" rel="noopener" aria-label="' + nomes[k] + '"><svg><use href="#r-' + k + '"/></svg></a>';
  }).join('');
  $('ano').textContent = new Date().getFullYear();
  $('abrirApp').href = baseApp + '?app=1';
  document.querySelectorAll('.linkApp').forEach(function (a) { a.href = baseApp + a.getAttribute('data-caminho'); });
  document.querySelectorAll('[data-zap]').forEach(function (a) { a.href = zap(a.getAttribute('data-zap')); });

  // ---------- Agendar pelo site ----------
  // Com a nuvem ligada (config.js com o código da oficina), o pedido vai direto para o app da oficina.
  // Sem ela, o mesmo pedido sai pronto no WhatsApp. No celular do cliente só ficam o nome/telefone
  // (para não digitar de novo) e os códigos dos pedidos dele.
  var URL_NUVEM = (CFG.nuvemUrl || '').replace(/\/+$/, ''), CHAVE = CFG.nuvemChave || '';
  var direto = !!(URL_NUVEM && CHAVE && /^[0-9a-f-]{36}$/i.test(CFG.pedidoOficina || ''));
  var modal = $('modal'), form = $('formAgendar');
  var ler = function (k, padrao) { try { return JSON.parse(localStorage.getItem(k)) || padrao; } catch (e) { return padrao; } };
  var gravar = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var soDig = function (t) { return String(t || '').replace(/\D/g, ''); };
  var hojeISO = function () { var d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
  var dataBR = function (iso) { return iso ? iso.split('-').reverse().join('/') : ''; };
  function novoCodigo() { var a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', c = ''; var r = new Uint8Array(4); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(r) : r.forEach(function (_, i) { r[i] = Math.random() * 255; }); for (var i = 0; i < 4; i++) c += a[r[i] % a.length]; return SIGLA + '-' + c; }
  function mostrar(qual) { form.hidden = qual !== 'form'; $('agOk').hidden = qual !== 'ok'; $('agLista').hidden = qual !== 'lista'; $('modalTitulo').textContent = qual === 'lista' ? 'Meus pedidos' : qual === 'ok' ? 'Pedido feito' : 'Agendar serviço'; }
  function abrirModal(servico) {
    var c = ler(CHAVE_LS + 'cliente', {});
    form.reset(); $('agErro').innerHTML = '';
    $('agNome').value = c.nome || ''; $('agTel').value = c.tel || ''; $('agVeic').value = c.veiculo || ''; $('agPlaca').value = c.placa || '';
    $('agServ').value = servico || ''; $('agData').min = hojeISO();
    mostrar('form');
    if (modal.showModal) modal.showModal(); else modal.setAttribute('open', '');
    setTimeout(function () { (c.nome ? (servico ? $('agData') : $('agServ')) : $('agNome')).focus(); }, 50);
  }
  function fecharModal() { if (modal.close) modal.close(); else modal.removeAttribute('open'); }
  function listarPedidos() {
    var l = ler(CHAVE_LS + 'pedidos', []);
    $('meusPedidos').hidden = !l.length;
    return l;
  }
  listarPedidos();
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-agendar]');
    if (a) { e.preventDefault(); abrirModal(a.getAttribute('data-agendar')); return; }
    if (e.target.closest('[data-fechar]')) fecharModal();
  });
  modal.addEventListener('click', function (e) { if (e.target === modal) fecharModal(); });
  $('agNovo').addEventListener('click', function () { abrirModal(''); });
  $('meusPedidos').addEventListener('click', function (e) {
    e.preventDefault();
    $('agLista').innerHTML = listarPedidos().map(function (p) {
      return '<div class="pedido-item"><div><b>' + esc(p.codigo) + '</b><br><span>' + esc(p.servico) + '</span></div><span>' + esc(p.quando) + '</span></div>';
    }).join('') + '<button class="btn btn--amarelo" type="button" data-agendar="">Novo pedido</button>';
    mostrar('lista'); if (modal.showModal) modal.showModal(); else modal.setAttribute('open', '');
  });
  $('agData').addEventListener('change', function () {
    var v = this.value, d = v && new Date(v + 'T12:00:00');
    $('agErro').innerHTML = d && d.getDay() === 0 ? '<div class="erro">Aos domingos a oficina fica fechada. Escolha outro dia.</div>' : '';
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = function (id) { return $(id).value.trim(); }, erro = $('agErro');
    var falha = function (t, campo) { erro.innerHTML = '<div class="erro"></div>'; erro.firstChild.textContent = t; if (campo) $(campo).focus(); };
    if (v('agSite')) return;
    var nome = v('agNome'), tel = v('agTel'), serv = v('agServ'), data = v('agData');
    if (nome.length < 2) return falha('Digite seu nome.', 'agNome');
    if (soDig(tel).length < 10) return falha('Digite seu WhatsApp com DDD, por exemplo (15) 99999-9999.', 'agTel');
    if (serv.length < 3) return falha('Conte qual serviço precisa ou o que está acontecendo.', 'agServ');
    if (data && data < hojeISO()) return falha('Escolha uma data a partir de hoje.', 'agData');
    if (data && new Date(data + 'T12:00:00').getDay() === 0) return falha('Aos domingos a oficina fica fechada. Escolha outro dia.', 'agData');
    var codigo = novoCodigo(), placa = v('agPlaca').toUpperCase().replace(/[^A-Z0-9]/g, ''), veiculo = v('agVeic'), periodo = $('agPeriodo').value;
    var pref = (data ? dataBR(data) : 'Quando puder') + ' · ' + periodo + ' · Pedido ' + codigo;
    var resumo = 'Olá! Quero agendar pelo site.\nPedido: ' + codigo + '\nNome: ' + nome + '\n' + (veiculo ? 'Carro: ' + veiculo + '\n' : '') + (placa ? 'Placa: ' + placa + '\n' : '') + 'Serviço: ' + serv + '\nDia: ' + (data ? dataBR(data) : 'quando puder') + ' (' + periodo.toLowerCase() + ')';
    gravar(CHAVE_LS + 'cliente', {nome: nome, tel: tel, veiculo: veiculo, placa: placa});
    var concluir = function (peloZap) {
      var l = ler(CHAVE_LS + 'pedidos', []); l.unshift({codigo: codigo, servico: serv.slice(0, 60), quando: data ? dataBR(data) : 'a combinar'}); gravar(CHAVE_LS + 'pedidos', l.slice(0, 10)); listarPedidos();
      $('agCodigo').textContent = codigo;
      $('agOkTxt').textContent = peloZap ? 'Abrimos o WhatsApp com o pedido pronto: é só tocar em enviar. ' + CURTO_M + ' responde confirmando o horário.' : CURTO_M + ' recebeu e vai chamar você no WhatsApp para confirmar o horário.';
      $('agZap').href = zap(peloZap ? resumo : 'Olá! Acabei de fazer o pedido ' + codigo + ' pelo site.');
      $('agZap').textContent = peloZap ? 'Abrir o WhatsApp de novo' : 'Falar agora no WhatsApp';
      mostrar('ok'); modal.scrollTop = 0;
    };
    if (!direto) { window.open(zap(resumo), '_blank', 'noopener'); return concluir(true); }
    var b = $('agEnviar'); b.disabled = true; b.textContent = 'Enviando…';
    fetch(URL_NUVEM + '/rest/v1/pedidos', {method: 'POST', headers: {apikey: CHAVE, 'Content-Type': 'application/json', Prefer: 'return=minimal'},
      body: JSON.stringify({oficina_id: CFG.pedidoOficina, nome: nome, telefone: tel, placa: placa || null, veiculo: veiculo || null, problema: serv, preferencia: pref.slice(0, 80)})})
      .then(function (r) { if (r.ok) return concluir(false); return r.text().then(function (t) { throw new Error(t); }); })
      .catch(function (er) {
        if (/muitos pedidos/i.test(er.message)) return falha('Muitos pedidos deste aparelho agora. Tente mais tarde ou chame no WhatsApp.');
        window.open(zap(resumo), '_blank', 'noopener'); concluir(true); // sem internet ou nuvem fora: manda pelo WhatsApp
      })
      .finally(function () { b.disabled = false; b.textContent = 'Enviar pedido'; });
  });

  // Menu do celular
  var menu = $('menu'), botao = $('abrirMenu');
  function fecharMenu() { menu.classList.remove('aberto'); botao.setAttribute('aria-expanded', 'false'); botao.innerHTML = '<svg><use href="#i-menu"/></svg>'; botao.setAttribute('aria-label', 'Abrir menu'); }
  botao.addEventListener('click', function () {
    var abrir = !menu.classList.contains('aberto');
    if (!abrir) return fecharMenu();
    menu.classList.add('aberto'); botao.setAttribute('aria-expanded', 'true'); botao.innerHTML = '<svg><use href="#i-fechar"/></svg>'; botao.setAttribute('aria-label', 'Fechar menu');
  });
  menu.addEventListener('click', function (e) { if (e.target.tagName === 'A') fecharMenu(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { fecharMenu(); $('busca').hidden = true; $('abrirBusca').setAttribute('aria-expanded', 'false'); } });

  // Busca
  $('abrirBusca').addEventListener('click', function () {
    var f = $('busca'); f.hidden = !f.hidden; this.setAttribute('aria-expanded', String(!f.hidden));
    if (!f.hidden) { fecharMenu(); $('buscaCampo').focus(); }
  });
  $('busca').addEventListener('submit', function (e) {
    e.preventDefault(); desenharServicos($('buscaCampo').value.trim());
    this.hidden = true; $('abrirBusca').setAttribute('aria-expanded', 'false');
    $('servicos').scrollIntoView();
  });

  // Menu marca a seção que está na tela
  var links = Array.prototype.slice.call(menu.querySelectorAll('a'));
  var mapa = {inicio: 'inicio', servicos: 'servicos', destaques: 'servicos', sobre: 'sobre', avaliacoes: 'sobre', contato: 'contato'};
  if ('IntersectionObserver' in window) {
    var obs = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var alvo = '#' + mapa[e.target.id];
        links.forEach(function (a) { a.classList.toggle('ativo', a.getAttribute('href') === alvo); });
      });
    }, {rootMargin: '-45% 0px -50% 0px'});
    Object.keys(mapa).forEach(function (id) { var el = $(id); if (el) obs.observe(el); });

    // Entrada suave das seções
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      var aparece = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visivel'); aparece.unobserve(e.target); } });
      }, {rootMargin: '0px 0px -8% 0px'});
      document.querySelectorAll('.cabeca, .grade-servicos, .grade-destaques, .faixa__in, .sobre, .diferencas, .grade-depoimentos').forEach(function (el) { el.classList.add('aparece'); aparece.observe(el); });
    }
  }
})();
