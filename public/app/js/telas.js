// Telas do app.
// Os arquivos js/ são carregados em ordem pelo index.html e compartilham as mesmas variáveis.
// ---------- telas ----------
function cartaoOS(o){
  const k=carro(o.carroId)||{},c=cliente(k.clienteId)||{};
  return `<button class="card" data-act="abrirOS" data-id="${o.id}">
    <div class="row between"><span class="small muted num">Nº ${nOS(o.num)} · ${dataBR(o.data)}</span><span class="pill st-${o.status}">${STATUS[o.status]}</span></div>
    <div class="row" style="margin-top:10px">${placaHTML(k.placa)}<div class="grow"><strong>${h(k.modelo)}</strong><div class="small muted">${h(c.nome)}${o.mecanicoId&&nomeMembro(o.mecanicoId)?` · Mecânico: ${h(nomeMembro(o.mecanicoId))}`:''}</div></div></div>
    <div class="row between" style="margin-top:8px"><span class="small grow">${h(o.relato)}${(o.fotos||[]).length?` <span class="muted">· ${o.fotos.length} foto(s)</span>`:''}${(o.pagamentos||[]).length?(saldoDe(o)?` <span style="color:var(--warn);font-weight:600">· falta ${brl(saldoDe(o))}</span>`:' <span style="color:var(--ok);font-weight:600">· pago</span>'):''}${o.aprovacao&&!o.aprovacao.decisao&&o.status==='orcamento'?' <span class="muted">· link enviado</span>':''}${o.peca?' <span style="color:var(--warn);font-weight:600">· aguardando peça</span>':''}</span><span class="total">${brl(totalOS(o))}</span></div>
  </button>`;
}
function vLista(){
  setTitulo(db.cfg.nome);
  const abertas=db.os.filter(o=>o.status!=='entregue');
  const cont=s=>db.os.filter(o=>o.status===s).length;
  const eu=atual();
  const filtros=[...(eu&&ehEquipeDeOficina(eu)?[['meus','Meus serviços']]:[]),['abertas','Em aberto'],...ORDEM.map(s=>[s,STATUS[s]]),['todas','Todas']];
  let lista=st.filtro==='meus'?abertas.filter(o=>eu&&o.mecanicoId===eu.id):st.filtro==='todas'?db.os:st.filtro==='abertas'?abertas:db.os.filter(o=>o.status===st.filtro);
  lista=[...lista].sort((a,b)=>b.num-a.num);
  const aReceber=db.os.filter(o=>o.status==='pronto').reduce((s,o)=>s+totalOS(o),0);
  const agora=new Date(),hr=agora.getHours(),hj=(db.cfg.horario||[])[agora.getDay()]||'';
  const sauda=hr<12?'Bom dia':hr<18?'Boa tarde':'Boa noite';
  let aberto=false;const m=hj.match(/(\d\d):(\d\d)\D+(\d\d):(\d\d)/);if(m){const t=hr*60+agora.getMinutes();aberto=t>=m[1]*60+ +m[2]&&t<m[3]*60+ +m[4]}
  const dataH=agora.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'});
  return `
  <div class="ola"><div><span class="small muted">${h(dataH)}</span><b>${sauda}${db.cfg.dono?', '+h(db.cfg.dono):''}!</b></div>
    ${(db.cfg.horario||[]).some(Boolean)?`<span class="aberto ${aberto?'sim':'nao'}">${hj==='Fechado'||!hj?'Fechado hoje':(aberto?'Aberto · ':'Hoje · ')+h(hj.replace('–',' às '))}</span>`:''}</div>
  ${Sync.ligado()&&Sync.erro()&&Sync.disponivel()&&(!Sync.ultimo()||Date.now()-new Date(Sync.ultimo()).getTime()>3600e3)?`<button class="card aviso" data-act="irNuvem" style="border-color:var(--danger)"><b style="color:var(--danger)">A sincronização não está funcionando</b><br><span class="small">${h(Sync.erro())} Toque para ver.</span></button>`:''}
  ${Sync.atraso()>=2?`<button class="card" data-act="irAjustes" style="border-color:var(--bad)"><b>${Sync.pendentes()} alteração(ões) sem ir para a nuvem há ${Sync.atraso()>=48?Math.floor(Sync.atraso()/24)+' dias':Math.floor(Sync.atraso())+' horas'}</b><br><span class="small muted">${navigator.onLine?h(Sync.erro()||'Toque para ver em Ajustes.'):'Este celular está sem internet. Os dados estão salvos aqui e sobem quando a internet voltar.'}</span></button>`:''}
  ${agHoje().length?`<button class="card" data-act="irAgenda" style="border-color:var(--info)"><b>Hoje: ${agHoje().length} horário(s) marcado(s)</b><br><span class="small muted">${agHoje().sort((a,b)=>a.hora.localeCompare(b.hora)).slice(0,3).map(a=>h(a.hora+' '+a.nome.split(' ')[0])).join(' · ')}</span></button>`:''}
  ${Pedidos.novos()&&pode('orcamento')?`<button class="card aviso" data-act="abrirPedidos" style="border-color:var(--ok);background:var(--ok-bg)"><b style="color:var(--ok)">${Pedidos.novos()} pedido(s) novo(s) de clientes</b><br><span class="small">Toque para ver e criar o orçamento.</span></button>`:(Pedidos.lista().length&&pode('orcamento')?`<button class="card" data-act="abrirPedidos"><span class="small"><b>${Pedidos.lista().length}</b> pedido(s) de clientes aguardando resposta</span></button>`:'')}
  ${precisaBackup()?`<button class="card aviso" data-act="irBackup"><b>${db.cfg.ultimoBackup?`Faz ${diasDesde(db.cfg.ultimoBackup)} dias sem cópia de segurança.`:'Você ainda não salvou nenhuma cópia de segurança.'}</b><br><span class="small">Os dados ficam só neste celular. Toque para salvar uma cópia.</span></button>`:''}
  <div class="stats">
    <div class="stat"><b class="num">${cont('orcamento')}</b><span>Aguardando resposta</span></div>
    <div class="stat"><b class="num">${cont('aprovado')+cont('andamento')}</b><span>No pátio</span></div>
    <div class="stat"><b class="num">${cont('pronto')}</b><span>Prontos · ${brl(aReceber).replace(',00','')}</span></div>
  </div>
  <div class="chips" role="group" aria-label="Filtrar serviços">${filtros.map(([v,l])=>`<button class="chip" data-act="filtro" data-v="${v}" aria-pressed="${st.filtro===v}">${l}</button>`).join('')}</div>
  ${lista.length?lista.map(cartaoOS).join(''):`<div class="empty">Nenhum serviço aqui.<br>Toque em <b>+ Novo orçamento</b> para começar.</div>`}`;
}

function vEditor(){
  const o=st.draft;setTitulo(o.num?`Serviço nº ${nOS(o.num)}`:'Novo orçamento');
  const opts=db.carros.map(k=>{const c=cliente(k.clienteId);return`<option value="${k.id}" ${o.carroId===k.id?'selected':''}>${h(k.placa)} · ${h(k.modelo)} · ${h(c?.nome)}</option>`}).join('');
  const novo=o.carroId==='novo';
  return `
  <div class="card" style="display:flex;flex-direction:column;gap:10px">
    <label>Veículo<select data-f="carroId" data-re="1"><option value="">Escolha o carro…</option>${opts}<option value="novo" ${novo?'selected':''}>+ Cliente / carro novo</option></select></label>
    ${novo?`<div class="fields">
      <label class="span">Nome do cliente<input data-f="novo.nome" value="${h(o.novo?.nome)}" placeholder="Ex.: José da Silva"></label>
      <label class="span">WhatsApp<input data-f="novo.tel" inputmode="tel" value="${h(o.novo?.tel)}" placeholder="(15) 99999-9999"></label>
      <label>Placa<input data-f="novo.placa" value="${h(o.novo?.placa)}" placeholder="ABC1D23" style="text-transform:uppercase"></label>
      <label>Ano<input data-f="novo.ano" inputmode="numeric" value="${h(o.novo?.ano)}" placeholder="2018"></label>
      <label class="span">Modelo<input data-f="novo.modelo" value="${h(o.novo?.modelo)}" placeholder="Ex.: Fiat Palio 1.0"></label>
    </div>`:''}
    <div class="fields">
      <label>Quilometragem<input data-f="km" inputmode="numeric" value="${h(o.km)}" placeholder="85000"></label>
      ${temEquipe()?`<label class="span">Mecânico responsável<select data-f="mecanicoId"><option value="">Ninguém ainda</option>${equipe().filter(p=>p.cargo!=='atendente').map(p=>`<option value="${p.id}" ${o.mecanicoId===p.id?'selected':''}>${h(p.nome)} (${CARGOS[p.cargo]})</option>`).join('')}</select></label>`:''}
      <label>Situação<select data-f="status">${ORDEM.map(s=>`<option value="${s}" ${o.status===s?'selected':''}>${STATUS[s]}</option>`).join('')}</select></label>
      ${(window.SpeechRecognition||window.webkitSpeechRecognition)?'<button class="btn ghost span" data-act="ditar" style="min-height:40px">Ditar a reclamação por voz</button>':''}
      <label class="span">O que o cliente reclamou<textarea data-f="relato" placeholder="Ex.: barulho na roda dianteira">${h(o.relato)}</textarea></label>
    </div>
  </div>
  <h2>Peças e mão de obra</h2>
  ${(db.cfg.catalogo||[]).length||(db.cfg.pacotes||[]).length?`<div class="card"><span class="small muted">TOQUE PARA ADICIONAR</span><div class="cat" style="margin-top:8px">${(db.cfg.pacotes||[]).map((p,n)=>`<button class="chip" data-act="addPac" data-n="${n}" style="border-color:var(--accent)"><b>Pacote:</b>&nbsp;${h(p.nome)}<small>${brl(totalPac(p)).replace(',00','')}</small></button>`).join('')}${(db.cfg.catalogo||[]).map((c,n)=>`<button class="chip" data-act="addCat" data-n="${n}">+ ${h(c.desc)}<small>${brl(c.valor).replace(',00','')}</small></button>`).join('')}</div></div>`:''}
  <div class="card">
    ${o.itens.map((i,n)=>`<div class="item">
      <div class="desc"><select data-i="${n}" data-k="tipo" aria-label="Tipo"><option value="peca" ${i.tipo==='peca'?'selected':''}>Peça</option><option value="mao" ${i.tipo==='mao'?'selected':''}>Mão de obra</option></select><input data-i="${n}" data-k="desc" value="${h(i.desc)}" placeholder="Descrição" aria-label="Descrição"></div>
      <span class="small muted">Item ${n+1}</span>
      <label>Qtd<input data-i="${n}" data-k="qtd" inputmode="decimal" value="${h(i.qtd)}"></label>
      <label>Valor un.<input data-i="${n}" data-k="valor" inputmode="decimal" value="${h(i.valor)}"></label>
      <button class="x" data-act="rmItem" data-n="${n}" aria-label="Remover item ${n+1}">×</button>
    </div>`).join('')||'<p class="sub">Nenhum item ainda.</p>'}
    <div class="btns" style="margin-top:10px"><button class="btn" data-act="addItem" data-t="peca">+ Peça</button><button class="btn" data-act="addItem" data-t="mao">+ Mão de obra</button></div>
  </div>
  <div class="card" style="display:flex;flex-direction:column;gap:10px">
    <div class="fields"><label>Desconto (R$)${pode('desconto')?`<input data-f="desconto" inputmode="decimal" value="${h(o.desconto||'')}" placeholder="0">`:`<input value="${h(o.desconto?brl(o.desconto):'')}" placeholder="Só o dono" disabled>`}</label>
    <div style="display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-end"><span class="small muted">TOTAL</span><span class="total" id="tot">${brl(totalOS(o))}</span></div></div>
    <label>Observações<textarea data-f="obs" placeholder="Ex.: cliente vai trazer a peça">${h(o.obs)}</textarea></label>
  </div>
  <div id="erro"></div>
  <button class="btn primary full" data-act="salvarOS">Salvar</button>
  ${o.id?(pode('apagar')?`<div id="apagar"><button class="btn ghost danger full" data-act="pedirApagar">Apagar este serviço</button></div>`:'<p class="sub small" style="text-align:center">Só o dono pode apagar serviços.</p>'):''}`;
}

function textoZap(o){
  const k=carro(o.carroId),c=cliente(k.clienteId),cf=db.cfg;
  const mapaDe=c=>c.mapa??((window.VAZ_CONFIG||{}).mapa||''),instaDe=c=>c.insta??((window.VAZ_CONFIG||{}).instagram||'');
  const tipo=o.status==='orcamento'?'Orçamento':'Ordem de serviço';
  const linhas=t=>o.itens.filter(i=>i.tipo===t).map(i=>`• ${i.qtd}x ${i.desc} — ${brl(i.qtd*i.valor)}`).join('\n');
  const p=linhas('peca'),m=linhas('mao');
  let s=`*${cf.nome}*\n${tipo} nº ${nOS(o.num)} — ${dataBR(o.data)}\n\nOlá, ${c.nome.split(' ')[0]}!\nVeículo: ${k.modelo} ${k.ano||''} — placa ${k.placa}${o.km?` — ${km(o.km)}`:''}\nReclamação: ${o.relato}\n`;
  if(p)s+=`\n*Peças*\n${p}\n`;
  if(m)s+=`\n*Mão de obra*\n${m}\n`;
  if(Number(o.desconto))s+=`\nDesconto: -${brl(o.desconto)}`;
  s+=`\n*Total: ${brl(totalOS(o))}*\n`;
  if(o.status==='orcamento')s+=`\nOrçamento válido por ${cf.validade} dias. Responda *SIM* para aprovar.`;
  else if(o.status==='pronto'){const fa=saldoDe(o);s+=`\nSeu carro está pronto para retirar! 🚗${fa&&fa<totalOS(o)?`\nFalta pagar: ${brl(fa)}`:''}\nAtendemos ${(cf.horario||[])[new Date().getDay()]&&(cf.horario||[])[new Date().getDay()]!=='Fechado'?'hoje das '+cf.horario[new Date().getDay()].replace('–',' às '):'no horário da oficina'}.${mapaDe(cf)?`\n📍 Como chegar: ${mapaDe(cf)}`:''}${pixDaOS(o)?`\n\n*Pague com Pix* (${brl(pixDaOS(o).valor)}). Copie o código abaixo e cole no app do banco em "Pix copia e cola":\n${pixDaOS(o).cc}`:''}`}
  else if(o.status==='entregue'){const pr=proxRevisao(o);s+=`\nObrigado pela confiança!\nGarantia de ${cf.garantia} dias na mão de obra, até ${dataBR(garantiaAte(o))}.\nPróxima revisão sugerida: ${dataBR(pr.data)}${pr.km?' ou aos '+km(pr.km):''}.${instaDe(cf)?`\n📸 Siga a gente no Instagram: ${instaDe(cf)}`:''}`}
  else s+=`\nGarantia de ${cf.garantia} dias no serviço.`;
  return s;
}
function vDoc(){
  const o=db.os.find(x=>x.id===st.osId);if(!o){return vLista()}
  const k=carro(o.carroId),c=cliente(k.clienteId),cf=db.cfg;
  setTitulo(`Nº ${nOS(o.num)}`);
  const sub=o.itens.reduce((s,i)=>s+i.qtd*i.valor,0);
  const prox=ORDEM[ORDEM.indexOf(o.status)+1];
  const rotProx={aprovado:'Cliente aprovou',andamento:'Começar serviço',pronto:'Marcar como pronto',entregue:'Entregue ao cliente'}[prox];
  return `
  <div class="row between"><span class="pill st-${o.status}">${STATUS[o.status]}</span>${o.mecanicoId&&nomeMembro(o.mecanicoId)?`<span class="small muted grow">Mecânico: <b>${h(nomeMembro(o.mecanicoId))}</b></span>`:''}${pode('orcamento')?'<button class="btn ghost" data-act="editarOS">Editar</button>':''}</div>
  ${st.avisoPronto===o.id&&o.status==='pronto'?`<div class="card" style="border-color:var(--ok);background:var(--ok-bg);display:flex;flex-direction:column;gap:8px"><b style="color:var(--ok)">Carro pronto! Avise o cliente agora.</b>
    <a class="btn zap full" data-act="avisoFeito" href="${zapLink(c.tel,textoZap(o))}" target="_blank" rel="noopener">Avisar ${h(c.nome.split(' ')[0])} no WhatsApp</a><button class="btn ghost" data-act="avisoFechar">Agora não</button></div>`:''}
  ${prox?`<button class="btn full" data-act="avancar">${rotProx} →</button>`:''}
  ${secaoAprovacao(o)}
  ${secaoPeca(o)}
  ${secaoRastreio(o)}
  <article class="paper">
    <div class="top"><div class="brand">${cf.logo||!cf.semLogoPadrao?`<span class="band"><img src="${cf.logo||LOGO_PADRAO}" alt="${h(cf.nome)}"></span>`:''}<div><h3>${h(cf.nome)}</h3><div>${h(cf.end)}</div><div>${h(cf.tel)}${(cf.tel2??OFICINA_INICIAL.tel2)?' · '+h(cf.tel2??OFICINA_INICIAL.tel2):''}</div></div></div>
    <div class="kind">${o.status==='orcamento'?'Orçamento':o.status==='entregue'?'Comprovante de entrega':'Ordem de serviço'}<span>Nº ${nOS(o.num)}</span><span>${dataBR(o.data)}</span></div></div>
    <div class="meta">
      <div><span>Cliente</span>${h(c.nome)}</div><div><span>Telefone</span>${h(c.tel)}</div>
      <div><span>Veículo</span>${h(k.modelo)} ${h(k.ano)}</div><div><span>Placa · KM</span>${h(k.placa)} · ${km(o.km)}</div>
      <div style="grid-column:1/-1"><span>Reclamação</span>${h(o.relato)}</div>
    </div>
    <div class="tbl"><table><thead><tr><th>Descrição</th><th class="r">Qtd</th><th class="r">Unit.</th><th class="r">Total</th></tr></thead><tbody>
    ${['peca','mao'].map(t=>{const it=o.itens.filter(i=>i.tipo===t);return it.length?`<tr><td colspan="4" style="font-weight:700;padding-top:10px">${t==='peca'?'Peças':'Mão de obra'}</td></tr>`+it.map(i=>`<tr><td>${h(i.desc)}</td><td class="r">${h(i.qtd)}</td><td class="r">${brl(i.valor)}</td><td class="r">${brl(i.qtd*i.valor)}</td></tr>`).join(''):''}).join('')}
    </tbody></table></div>
    <div class="sum">${Number(o.desconto)?`<span>Subtotal ${brl(sub)}</span><span>Desconto −${brl(o.desconto)}</span>`:''}<strong>${brl(totalOS(o))}</strong></div>
    ${o.obs?`<p><b>Obs.:</b> ${h(o.obs)}</p>`:''}
    ${o.status==='entregue'?(()=>{const pr=proxRevisao(o),pg=pagos(o),fa=saldoDe(o);return `<p style="margin:10px 0 0"><b>Entregue em</b> ${dataBR((o.entregueEm||o.data).slice(0,10))}${(o.pagamentos||[]).length?` · <b>Pago:</b> ${brl(pg)}${fa?` · <b>Falta:</b> ${brl(fa)}`:''}`:''}</p><p style="margin:4px 0 0"><b>Próxima revisão sugerida:</b> ${dataBR(pr.data)}${pr.km?` ou aos ${km(pr.km)}`:''}</p>`})():''}
    <div class="foot"><span>${o.status==='orcamento'?`Orçamento válido por ${cf.validade} dias.`:o.status==='entregue'?`Garantia de ${cf.garantia} dias sobre a mão de obra, até ${dataBR(garantiaAte(o))}.`:`Garantia de ${cf.garantia} dias sobre a mão de obra.`}</span>${o.assinatura?`<img src="${o.assinatura}" alt="Assinatura do cliente" style="display:block;max-width:70%;max-height:90px;margin:12px auto -8px">`:''}<div class="sign">Assinatura do cliente</div></div>
  </article>
  <a class="btn zap full" href="${zapLink(c.tel,textoZap(o))}" target="_blank" rel="noopener">Enviar para ${h(c.nome.split(' ')[0])} no WhatsApp</a>
  <div class="btns"><button class="btn" data-act="copiar">Copiar mensagem</button><button class="btn" data-act="imprimir">Salvar PDF / imprimir</button></div>
  ${secaoAssinatura(o)}
  ${secaoAvaliacao(o)}
  <button class="btn ghost full" data-act="qrAbrir">Etiqueta QR do carro</button>
  ${secaoPagamento(o)}
  ${secaoFotos(o)}
  ${secaoHistorico(o)}
  ${st.fotoAberta?visorFoto(o):''}${st.assinar===o.id?visorAssinatura():''}${st.comparar===o.id?visorComparar(o):''}${st.qr===o.id?visorQR(o):''}${st.pix===o.id?visorPix(o):''}`;
}

function vClientes(){
  setTitulo('Clientes');
  const q=(st.busca||'').toLowerCase();
  const lista=db.clientes.filter(c=>!q||c.nome.toLowerCase().includes(q)||db.carros.some(k=>k.clienteId===c.id&&(k.placa.toLowerCase().includes(q)||k.modelo.toLowerCase().includes(q)))).sort((a,b)=>a.nome.localeCompare(b.nome));
  return `<label>Buscar por nome, placa ou modelo<input id="busca" data-busca="1" value="${h(st.busca||'')}" placeholder="Ex.: FQX ou Gol"></label>
  ${lista.map(c=>{const ks=db.carros.filter(k=>k.clienteId===c.id);return`<button class="card" data-act="abrirCliente" data-id="${c.id}">
    <div class="row between"><strong>${h(c.nome)}</strong><span class="small muted">${db.os.filter(o=>ks.some(k=>k.id===o.carroId)).length} serviço(s)</span></div>
    <div class="small muted">${h(c.tel)}</div>
    <div class="row" style="margin-top:8px">${ks.map(k=>`${placaHTML(k.placa)}<span class="small">${h(k.modelo)}</span>`).join('')}</div></button>`}).join('')||'<div class="empty">Ninguém encontrado.</div>'}`;
}
function vCliente(){
  const c=cliente(st.clienteId);setTitulo(c.nome.split(' ')[0]);
  const ks=db.carros.filter(k=>k.clienteId===c.id);
  return `<div class="card"><strong>${h(c.nome)}</strong><div class="muted">${h(c.tel)}</div>
    <a class="btn zap full" style="margin-top:10px" href="${zapLink(c.tel,`Olá, ${c.nome.split(' ')[0]}! Aqui é da ${db.cfg.nome}.`)}" target="_blank" rel="noopener">Chamar no WhatsApp</a></div>
  ${ks.map(k=>{const hs=db.os.filter(o=>o.carroId===k.id).sort((a,b)=>b.data.localeCompare(a.data));return`
    <h2>${h(k.modelo)} ${h(k.ano)}</h2>
    <div class="card"><div class="row">${placaHTML(k.placa)}<span class="muted small">${h(k.cor)}${hs[0]?.km?` · último km: ${km(hs[0].km)}`:''}</span></div>
    <div class="hist" style="margin-top:10px">${hs.map(o=>`<div><div class="row between"><span class="small muted num">${dataBR(o.data)} · ${km(o.km)}</span><span class="pill st-${o.status}">${STATUS[o.status]}</span></div>
      <div>${h(o.relato)}</div><div class="small muted">${h(o.itens.map(i=>i.desc).join(', '))}</div>
      <div class="row between"><span class="total" style="font-size:1.05rem">${brl(totalOS(o))}</span><button class="btn ghost" style="min-height:36px;padding:4px 10px" data-act="abrirOS" data-id="${o.id}">Ver</button></div></div>`).join('')||'<p class="sub">Sem serviços ainda.</p>'}</div></div>`}).join('')}`;
}

function vLembretes(){
  setTitulo('Lembretes de revisão');
  const ls=lembretes();
  return `<p class="sub">Carros que não voltam há ${db.cfg.meses} meses ou que já devem ter rodado ${km(Number(db.cfg.revisaoKm)||10000)} desde o último serviço (estimado pela média de uso). Um toque e a mensagem já vai pronta.</p>
  ${ls.map(({k,ult,meses,vencido,porKm,est})=>{const c=cliente(k.clienteId);const m=Math.floor(meses);
    const txt=porKm?`Olá, ${c.nome.split(' ')[0]}! Aqui é da ${db.cfg.nome}. 🔧\nPelas nossas contas, seu ${k.modelo} (placa ${k.placa}) já deve estar perto dos ${km(est)}, hora da revisão.\nQuer agendar? Temos horário esta semana.`:`Olá, ${c.nome.split(' ')[0]}! Aqui é da ${db.cfg.nome}. 🔧\nJá faz ${m} meses do último serviço no seu ${k.modelo} (placa ${k.placa}): ${ult.relato.toLowerCase()}.\nQue tal agendar uma revisão? Temos horário esta semana.`;
    return `<div class="card"><div class="row between"><div class="row">${placaHTML(k.placa)}<div><strong>${h(k.modelo)}</strong><div class="small muted">${h(c.nome)}</div></div></div>
      <span class="pill ${vencido?'st-andamento':'st-orcamento'}">${porKm?`≈ ${km(est)}`:vencido?`${m} meses`:'Vence logo'}</span></div>
      <p class="small" style="margin:10px 0">Último serviço: ${dataBR(ult.data)} · ${h(ult.relato)} · ${km(ult.km)}</p>
      <a class="btn zap full" href="${zapLink(c.tel,txt)}" target="_blank" rel="noopener">Chamar para revisão</a></div>`}).join('')||'<div class="empty">Nenhum carro precisando de revisão agora.</div>'}`;
}

// Atalho para o site da oficina (o site do Levi fica na pasta acima do app).
function secaoSite(){
  if(db.cfg.semLogoPadrao)return '';
  const dom=(window.VAZ_CONFIG||{}).dominio,l=dom?'https://'+dom.replace(/^www\./,'')+'/':new URL('../',location.href.split('#')[0].split('?')[0]).href;
  return `<h2>Site da oficina</h2><div class="card" style="display:flex;flex-direction:column;gap:10px">
    <p class="sub">A página da oficina na internet, com serviços, endereço e botão de WhatsApp.</p>
    <a class="btn primary full" href="${h(l)}" target="_blank" rel="noopener">Abrir o site</a>
    <a class="btn zap full" href="https://wa.me/?text=${encodeURIComponent('Conheça a '+db.cfg.nome+': '+l)}" target="_blank" rel="noopener">Compartilhar no WhatsApp</a></div>`;
}
function vConfig(){
  if(!pode('ajustes'))return telaBloqueio();
  Dono.renovar();
  setTitulo('Ajustes');const c=db.cfg;
  const topo=Dono.temPin()?`<div class="card row between"><span class="small"><b>Área do dono aberta</b></span><button class="btn" data-act="pinBloquear" style="min-height:40px">Trancar</button></div>`:'';
  return `${topo}${resumoDono()}<button class="btn full" data-act="irGestao">Ver gestão completa: faturamento, placas e mecânicos</button>${secaoSite()}${secaoLinkPedidos()}${secaoPin()}${secaoEquipe()}<h2>Oficina</h2><div class="card fields">
    <label class="span">Nome da oficina<input data-cfg="nome" value="${h(c.nome)}"></label>
    <label class="span">Nome do dono<input data-cfg="dono" value="${h(c.dono)}" placeholder="Ex.: Levi"></label>
    <label class="span">Telefone / WhatsApp<input data-cfg="tel" value="${h(c.tel)}"></label>
    <label class="span">Segundo WhatsApp (opcional)<input data-cfg="tel2" inputmode="tel" value="${h(c.tel2??OFICINA_INICIAL.tel2)}"></label>
    <label class="span">Endereço<input data-cfg="end" value="${h(c.end)}"></label>
    <label class="span">Link do Google Maps<input data-cfg="mapa" inputmode="url" value="${h(c.mapa??((window.VAZ_CONFIG||{}).mapa||''))}" placeholder="https://maps.app.goo.gl/..."></label>
    <label class="span">Instagram da oficina<input data-cfg="insta" inputmode="url" value="${h(c.insta??((window.VAZ_CONFIG||{}).instagram||''))}" placeholder="https://www.instagram.com/..."></label>
    <label>Tipo da chave Pix<select data-cfg="pixTipo">${Object.entries(PIX_TIPOS).map(([k,v])=>`<option value="${k}"${(c.pixTipo||'cpf')===k?' selected':''}>${v}</option>`).join('')}</select></label>
    <label>Chave Pix<input data-cfg="pixChave" value="${h(c.pixChave||'')}" placeholder="Vazio: não cobra por Pix"></label>
    <label>Nome no Pix (como no banco)<input data-cfg="pixNome" value="${h(c.pixNome||'')}" placeholder="${h(c.nome)}"></label>
    <label>Cidade no Pix<input data-cfg="pixCidade" value="${h(c.pixCidade||'')}" placeholder="São Miguel Arcanjo"></label>
    <label>Lembrar revisão após (meses)<input data-cfg="meses" inputmode="numeric" value="${h(c.meses)}"></label>
    <label>Validade do orçamento (dias)<input data-cfg="validade" inputmode="numeric" value="${h(c.validade)}"></label>
    <label>Garantia (dias)<input data-cfg="garantia" inputmode="numeric" value="${h(c.garantia)}"></label>
    <label>Revisão a cada (km)<input data-cfg="revisaoKm" inputmode="numeric" value="${h(c.revisaoKm||10000)}"></label>
    <label class="span">Link de avaliação no Google<input data-cfg="linkGoogle" value="${h(c.linkGoogle||'')}" placeholder="https://g.page/r/..."></label>
  </div>
  <p class="sub">As mudanças são salvas sozinhas. O nome, telefone e endereço aparecem nos orçamentos e nas mensagens.</p>
  <h2>Logo e cor</h2>
  <div class="card" style="display:flex;flex-direction:column;gap:12px">
    <div class="logoprev"><img src="${c.logo||LOGO_PADRAO}" alt="Logo atual"></div>
    <div class="row"><label class="btn" style="text-transform:none;letter-spacing:0;font-size:1rem;color:var(--ink)">Usar outro logo<input type="file" id="logoFile" accept="image/*" hidden></label>
      ${c.logo?'<button class="btn ghost" data-act="tirarLogo">Voltar ao logo da Levi</button>':''}</div>
    <div><span class="small muted">COR DA OFICINA</span><div class="cores" style="margin-top:8px">${Object.entries(CORES).map(([k,v])=>`<button class="cor" style="background:${v[0]}" data-act="cor" data-v="${k}" aria-label="${k}" aria-pressed="${c.cor===k}"></button>`).join('')}</div></div>
  </div>
  <h2>Horário</h2>
  <div class="card fields">${['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'].map((d,i)=>`<label>${d}<input data-hor="${i}" value="${h((c.horario||[])[i]||'')}" placeholder="08:00–18:00 ou Fechado"></label>`).join('')}</div>
  <h2>Serviços e preços</h2>
  <div class="card" style="display:flex;flex-direction:column;gap:10px"><p class="sub">${(c.catalogo||[]).length} serviço(s) e peça(s) e ${(c.pacotes||[]).length} pacote(s) cadastrados. Aparecem como botões no orçamento.</p>
    <button class="btn primary full" data-act="irPrecos">Gerenciar serviços e preços</button></div>
  <h2 id="backup">Cópia de segurança</h2>
  <div class="card" style="display:flex;flex-direction:column;gap:10px">
    <p class="sub">Os dados ficam só neste celular. Salve uma cópia toda semana e guarde no WhatsApp (mande para você mesmo) ou no Google Drive. Para trocar de celular, é só restaurar a cópia no aparelho novo.</p>
    <p class="small"><b>Última cópia:</b> ${db.cfg.ultimoBackup?`${h(dataBR(db.cfg.ultimoBackup.slice(0,10)))} (${diasDesde(db.cfg.ultimoBackup)===0?'hoje':diasDesde(db.cfg.ultimoBackup)+' dia(s) atrás'})`:'nenhuma ainda'}</p>
    <button class="btn primary full" data-act="backup">Salvar cópia de segurança</button>
    <button class="btn full" data-act="planilha">Exportar planilha de serviços</button>
    <div id="restaurar"><label class="btn ghost full" style="text-transform:none;letter-spacing:0;font-size:1rem;color:var(--ink)">Restaurar de uma cópia<input type="file" id="restoreFile" accept="application/json,.json" hidden></label></div>
  </div>
  ${secaoNuvem()}
  ${TESTE?`<h2>Versão de teste</h2>
  <div class="card" style="display:flex;flex-direction:column;gap:10px"><p class="sub">Aqui tudo é de exemplo e fica só neste aparelho. Pode mexer à vontade: nada vai para o app de verdade.</p>
  <div id="reset"><button class="btn full" data-act="pedirReset">Voltar aos dados de exemplo</button></div>
  <a class="btn primary full" href="./?app=1">Abrir o app de verdade</a></div>`
  :(db.cfg.demo?`<h2>Dados</h2><div id="zerar"><button class="btn full" data-act="pedirZerar">Começar do zero (apagar exemplos)</button></div>`:'')}
  ${CONTATO_DEV?`<h2>Suporte</h2><div class="card" style="display:flex;flex-direction:column;gap:10px"><p class="sub">Achou um erro, quer mudar algo ou tem uma ideia? Fale direto com quem fez o app.</p>
    <a class="btn zap full" href="${zapLink(CONTATO_DEV,`Olá${DESENVOLVEDOR?', '+DESENVOLVEDOR.split(' ')[0]:''}! Aqui é da ${db.cfg.nome}. Sobre o app (versão ${APP_VERSAO}): `)}" target="_blank" rel="noopener">Falar com o desenvolvedor</a></div>`:''}
  <p class="sobre"><a href="privacidade/" target="_blank" rel="noopener" style="color:inherit">Privacidade e termos de uso</a><br>${h(APP_NOME)} · versão ${h(APP_VERSAO)}${DESENVOLVEDOR?`<br>Desenvolvido por ${h(DESENVOLVEDOR)}${CONTATO_DEV?` · ${h(CONTATO_DEV)}`:''}`:''}</p>`;
}

