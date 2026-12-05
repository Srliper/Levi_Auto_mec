// Preços, pagamentos, aprovação, extras do serviço, agenda, acompanhamento e gestão.
// Os arquivos js/ são carregados em ordem pelo index.html e compartilham as mesmas variáveis.
// ---------- Serviços e preços (só o dono) ----------
const numBR=v=>{const t=String(v??'').trim().replace(/R\$\s*/i,'');return Number(t.includes(',')?t.replace(/\./g,'').replace(',','.'):t)||0};
const totalPac=p=>(p.itens||[]).reduce((s,i)=>s+(Number(i.qtd)||0)*(Number(i.valor)||0),0);
function linhaCat(it,n){return `<div class="catrow2">
  <input class="nome" data-cat="${n}" data-k="desc" value="${h(it.desc)}" aria-label="Nome do serviço ou peça" placeholder="Nome do serviço ou peça">
  <button class="x" data-act="rmCat" data-n="${n}" aria-label="Remover ${h(it.desc)}">×</button>
  <select data-cat="${n}" data-k="tipo" aria-label="Tipo"><option value="mao" ${it.tipo==='mao'?'selected':''}>Mão de obra</option><option value="peca" ${it.tipo==='peca'?'selected':''}>Peça</option></select>
  <label class="preco"><span>R$</span><input data-cat="${n}" data-k="valor" inputmode="decimal" value="${h(String(it.valor).replace('.',','))}" aria-label="Preço de ${h(it.desc)}"></label>
  ${it.tipo==='peca'?`<label class="preco" style="grid-column:1/-1"><span>Estoque</span><input data-cat="${n}" data-k="estoque" inputmode="decimal" value="${h(it.estoque??'')}" placeholder="não controlar" aria-label="Estoque de ${h(it.desc)}" style="${typeof it.estoque==='number'&&it.estoque<=(it.minimo??2)?'border-color:var(--danger);color:var(--danger)':''}"><span>mínimo</span><input data-cat="${n}" data-k="minimo" inputmode="decimal" value="${h(it.minimo??'')}" placeholder="2" aria-label="Estoque mínimo de ${h(it.desc)}"></label>`:''}</div>`}
function formPacote(p){
  const cat=db.cfg.catalogo||[];
  return `<div class="card" id="formPac" style="display:flex;flex-direction:column;gap:10px">
    <strong>${p.id?'Editar pacote':'Novo pacote'}</strong>
    <label>Nome do pacote<input data-pk="nome" value="${h(p.nome||'')}" placeholder="Ex.: Troca de óleo completa"></label>
    ${(p.itens||[]).map((i,n)=>`<div class="item" style="grid-template-columns:1fr 64px 96px 36px">
      <div class="desc"><select data-pi="${n}" data-k="tipo" aria-label="Tipo"><option value="peca" ${i.tipo==='peca'?'selected':''}>Peça</option><option value="mao" ${i.tipo==='mao'?'selected':''}>Mão de obra</option></select><input data-pi="${n}" data-k="desc" value="${h(i.desc)}" aria-label="Descrição"></div>
      <span class="small muted">Item ${n+1}</span>
      <label>Qtd<input data-pi="${n}" data-k="qtd" inputmode="decimal" value="${h(i.qtd)}"></label>
      <label>Valor un.<input data-pi="${n}" data-k="valor" inputmode="decimal" value="${h(String(i.valor).replace('.',','))}"></label>
      <button class="x" data-act="pacRmItem" data-n="${n}" aria-label="Remover item">×</button></div>`).join('')||'<p class="sub small">Adicione os itens do pacote.</p>'}
    <label>Adicionar item da tabela<select id="pacAddSel"><option value="">Escolha…</option>${cat.map((c,n)=>`<option value="${n}">${h(c.desc)} · ${brl(c.valor)}</option>`).join('')}</select></label>
    <button class="btn" data-act="pacAddAvulso">+ Item que não está na tabela</button>
    <div class="row between"><span class="small muted">TOTAL DO PACOTE</span><span class="total" id="pacTotal">${brl(totalPac(p))}</span></div>
    <div id="pacMsg"></div>
    <div class="btns"><button class="btn" data-act="pacCancelar">Cancelar</button><button class="btn primary" data-act="pacSalvar">Salvar pacote</button></div>
    ${p.id?'<div id="pacApagar"><button class="btn ghost danger full" data-act="pacPedirApagar">Apagar pacote</button></div>':''}</div>`;
}
function vPrecos(){
  if(!pode('ajustes'))return telaBloqueio();
  Dono.renovar();setTitulo('Serviços e preços');
  db.cfg.catalogo=db.cfg.catalogo||[];db.cfg.pacotes=db.cfg.pacotes||[];
  const q=(st.pBusca||'').toLowerCase().trim(),cat=db.cfg.catalogo;
  const idx=cat.map((it,n)=>({it,n})).filter(x=>!q||x.it.desc.toLowerCase().includes(q));
  const mao=idx.filter(x=>x.it.tipo!=='peca'),pec=idx.filter(x=>x.it.tipo==='peca');
  const pacs=db.cfg.pacotes.map((p,n)=>({p,n})).filter(x=>!q||x.p.nome.toLowerCase().includes(q));
  return `<p class="sub">Esses preços aparecem como botões no orçamento: um toque e o item entra com o valor certo. Mudou aqui, vale para os próximos orçamentos (os já feitos não mudam).</p>
  <label>Buscar<input id="pBusca" data-pbusca="1" value="${h(st.pBusca||'')}" placeholder="Ex.: óleo, freio, alinhamento"></label>
  <h2>Mão de obra <span class="small muted">(${mao.length})</span></h2>
  <div class="card">${mao.map(x=>linhaCat(x.it,x.n)).join('')||'<p class="sub">Nenhum serviço.</p>'}
    <button class="btn full" style="margin-top:10px" data-act="addCatCfg" data-t="mao">+ Novo serviço</button></div>
  <h2>Peças <span class="small muted">(${pec.length})</span></h2>
  <div class="card">${pec.map(x=>linhaCat(x.it,x.n)).join('')||'<p class="sub">Nenhuma peça.</p>'}
    <button class="btn full" style="margin-top:10px" data-act="addCatCfg" data-t="peca">+ Nova peça</button></div>
  <h2>Pacotes <span class="small muted">(${pacs.length})</span></h2>
  <p class="sub small">Um pacote junta vários itens (ex.: óleo + filtro + mão de obra). No orçamento, um toque adiciona tudo.</p>
  ${st.editPac?formPacote(st.editPac):''}
  ${pacs.map(x=>`<div class="card row between"><div class="grow"><strong>${h(x.p.nome)}</strong><div class="small muted">${(x.p.itens||[]).map(i=>h(i.desc)).join(' + ')}</div></div><span class="total">${brl(totalPac(x.p))}</span><button class="btn" style="min-height:40px" data-act="pacEditar" data-n="${x.n}">Editar</button></div>`).join('')}
  ${st.editPac?'':'<button class="btn full" data-act="pacNovo">+ Novo pacote</button>'}
  <h2>Reajustar preços</h2>
  <div class="card" style="display:flex;flex-direction:column;gap:10px" id="reajuste">
    <div class="fields"><label>Percentual (%)<input id="rjPct" inputmode="decimal" placeholder="Ex.: 10 ou -5"></label>
    <label>Aplicar em<select id="rjAlvo"><option value="todos">Tudo</option><option value="mao">Só mão de obra</option><option value="peca">Só peças</option></select></label>
    <label class="span">Arredondar<select id="rjArred"><option value="1">Para reais inteiros (R$ 55)</option><option value="5">De 5 em 5 reais (R$ 55, R$ 60)</option><option value="0">Não arredondar</option></select></label></div>
    <div id="rjMsg"></div><button class="btn full" data-act="rjVer">Ver como fica</button></div>
  <h2>Colar lista de preços</h2>
  <div class="card"><div id="colarPrecos"><button class="btn full" data-act="colarAbrir">Colar uma lista de uma vez</button></div></div>`;
}

// ---------- Pagamentos, comprovante e aprovação por link ----------
const FORMAS={pix:'Pix',dinheiro:'Dinheiro',debito:'Cartão de débito',credito:'Cartão de crédito',fiado:'Fiado (a receber)'};
const pagos=o=>(o.pagamentos||[]).filter(p=>p.forma!=='fiado').reduce((s,p)=>s+Number(p.valor||0),0);
const fiadoDe=o=>(o.pagamentos||[]).filter(p=>p.forma==='fiado').reduce((s,p)=>s+Number(p.valor||0),0);
const saldoDe=o=>Math.max(0,Math.round((totalOS(o)-pagos(o))*100)/100);
// O que ainda não foi pago nem combinado como fiado
const livreDe=o=>Math.max(0,Math.round((saldoDe(o)-fiadoDe(o))*100)/100);
function garantiaAte(o){const d=new Date(o.entregueEm||Date.now());d.setDate(d.getDate()+(Number(db.cfg.garantia)||90));return d.toISOString().slice(0,10)}
function baixarEstoque(o){if(o.estoqueBaixado)return;let n=0;for(const i of o.itens.filter(x=>x.tipo==='peca')){const c=(db.cfg.catalogo||[]).find(x=>x.tipo==='peca'&&x.desc.toLowerCase()===String(i.desc).toLowerCase()&&typeof x.estoque==='number');if(c){c.estoque=Math.round((c.estoque-(Number(i.qtd)||0))*100)/100;n++}}o.estoqueBaixado=true;if(n)registrar(o,`Baixa no estoque de ${n} peça(s)`)}
function proxRevisao(o){const d=new Date(o.entregueEm||Date.now());d.setMonth(d.getMonth()+(Number(db.cfg.meses)||6));return{data:d.toISOString().slice(0,10),km:o.km?Number(o.km)+(Number(db.cfg.revisaoKm)||10000):null}}
function secaoPagamento(o){
  if(o.status==='orcamento')return '';
  const tot=totalOS(o),pg=pagos(o),fi=fiadoDe(o),falta=saldoDe(o),livre=livreDe(o),podeReg=pode('orcamento');
  const ps=(o.pagamentos||[]);
  return `<h2>Pagamento</h2><div class="card" style="display:flex;flex-direction:column;gap:10px">
    <div class="stats" style="grid-template-columns:repeat(3,1fr)"><div class="stat"><b class="num">${curto(tot)}</b><span>Total</span></div>
      <div class="stat"><b class="num" style="color:var(--ok)">${curto(pg)}</b><span>Recebido</span></div>
      <div class="stat"><b class="num" style="color:${falta?'var(--warn)':'var(--ok)'}">${falta?curto(falta):'Pago'}</b><span>${falta?(fi?`Falta (${curto(fi)} fiado)`:'Falta receber'):'Quitado'}</span></div></div>
    ${ps.length?`<ul class="hist">${ps.map((p,i)=>`<li><time>${dataBR(p.data)}</time><span class="grow">${h(FORMAS[p.forma]||p.forma)} · <b>${brl(p.valor)}</b>${p.forma==='fiado'&&p.venc?` · vence ${dataBR(p.venc)}${p.venc<hoje()?' <b style="color:var(--danger)">(vencido)</b>':''}`:''}</span>
      ${p.forma==='fiado'&&podeReg?`<button class="btn" style="min-height:34px;padding:2px 10px" data-act="pgReceber" data-i="${i}">Recebi</button>`:''}${pode('apagar')?`<button class="x" style="height:34px" data-act="pgApagar" data-i="${i}" aria-label="Apagar pagamento">×</button>`:''}</li>`).join('')}</ul>`:''}
    ${podeReg&&livre>0?`<div class="fields"><label>Forma<select id="pgForma">${Object.entries(FORMAS).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label>
      <label>Valor (R$)<input id="pgValor" inputmode="decimal" value="${String(livre.toFixed(2)).replace('.',',')}"></label>
      <label class="span" id="pgVencBox" hidden>Vencimento do fiado<input id="pgVenc" type="date" value="${(()=>{const d=new Date();d.setDate(d.getDate()+30);return d.toISOString().slice(0,10)})()}"></label></div>
      <div id="pgMsg"></div><button class="btn primary full" data-act="pgRegistrar">Registrar pagamento</button>`:''}
    ${podeReg&&livre>0?(pixChave()?`<button class="btn full" data-act="pixAbrir">Cobrar com Pix (QR Code e copia e cola)</button>`:`<p class="small muted" style="margin:0">Para cobrar com Pix pelo app, cadastre a chave Pix em Ajustes.</p>`):''}
  </div>`;
}
const Aprov=(()=>{
  const pronto=()=>Nuvem.ativo&&Nuvem.conectado()&&!Nuvem.bloqueado();
  const novoToken=()=>[...crypto.getRandomValues(new Uint8Array(18))].map(b=>b.toString(16).padStart(2,'0')).join('');
  const link=t=>new URL('aprovar/?t='+t,location.href.split('#')[0].split('?')[0]).href;
  async function publicar(o){
    const k=carro(o.carroId),c=cliente(k.clienteId),t=novoToken(),dias=Math.max(1,Number(db.cfg.validade)||7);
    const dados={oficina:db.cfg.nome,oficinaTel:db.cfg.tel,num:nOS(o.num),data:dataBR(o.data),cliente:c.nome,veiculo:`${k.modelo} ${k.ano||''}`.trim(),placa:k.placa,km:o.km?km(o.km):'',relato:o.relato,
      itens:o.itens.map(i=>({tipo:i.tipo,desc:i.desc,qtd:i.qtd,valor:i.valor})),desconto:Number(o.desconto)||0,total:totalOS(o),garantia:Number(db.cfg.garantia)||0};
    await Nuvem.api('/rest/v1/aprovacoes',{metodo:'POST',prefer:'return=minimal',corpo:{token:t,os_id:o.id,dados,expira_em:new Date(Date.now()+dias*864e5).toISOString()}});
    o.aprovacao={token:t,enviadoEm:new Date().toISOString()};registrar(o,'Link de aprovação gerado para o cliente');save();return link(t);
  }
  async function verificar(){
    if(!pronto())return false;const pend=db.os.filter(o=>o.aprovacao&&o.aprovacao.token&&!o.aprovacao.decisao);if(!pend.length)return false;
    let r;try{r=await Nuvem.api(`/rest/v1/aprovacoes?select=token,decisao,nome_resposta,motivo,respondido_em&token=in.(${pend.map(o=>o.aprovacao.token).join(',')})&decisao=not.is.null`)}catch(e){return false}
    let mudou=false;
    for(const a of r||[]){const o=pend.find(x=>x.aprovacao.token===a.token);if(!o)continue;
      o.aprovacao={...o.aprovacao,decisao:a.decisao,nome:a.nome_resposta||'',motivo:a.motivo||'',respondidoEm:a.respondido_em};
      if(a.decisao==='aprovado'){if(o.status==='orcamento')o.status='aprovado';registrar(o,'Aprovou o orçamento pelo link',a.nome_resposta?a.nome_resposta+' (cliente)':'Cliente');toast(`Orçamento nº ${nOS(o.num)} APROVADO pelo cliente!`)}
      else{registrar(o,'Recusou o orçamento pelo link'+(a.motivo?': '+a.motivo:''),a.nome_resposta?a.nome_resposta+' (cliente)':'Cliente');toast(`Orçamento nº ${nOS(o.num)} recusado pelo cliente`)}
      mudou=true}
    if(mudou)save();return mudou;
  }
  return{pronto,publicar,verificar,link};
})();
function secaoAprovacao(o){
  if(!pode('orcamento'))return '';
  const a=o.aprovacao,k=carro(o.carroId),c=cliente(k.clienteId);
  if(a&&a.decisao)return `<div class="card ${a.decisao==='aprovado'?'':'aviso'}" style="${a.decisao==='aprovado'?'border-color:var(--ok);background:var(--ok-bg)':''}"><b>${a.decisao==='aprovado'?'Aprovado pelo cliente pelo link':'Recusado pelo cliente pelo link'}</b><div class="small">${h(a.nome||'')}${a.respondidoEm?' · '+new Date(a.respondidoEm).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):''}${a.motivo?' · Motivo: '+h(a.motivo):''}</div></div>`;
  if(o.status!=='orcamento')return '';
  if(!Aprov.pronto())return `<p class="sub small">Ligue a nuvem em Ajustes para o cliente aprovar o orçamento por um link.</p>`;
  if(a&&a.token){const l=Aprov.link(a.token);return `<div class="card" style="display:flex;flex-direction:column;gap:8px"><b>Aguardando o cliente responder pelo link</b><span class="small muted">Enviado em ${new Date(a.enviadoEm).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}. A resposta aparece aqui sozinha.</span>
    <a class="btn zap full" href="${zapLink(c.tel,`Olá, ${c.nome.split(' ')[0]}! Aqui é da ${db.cfg.nome}. Seu orçamento nº ${nOS(o.num)} do ${k.modelo} (${brl(totalOS(o))}) está neste link. É só abrir e tocar em Aprovar: ${l}`)}" target="_blank" rel="noopener">Enviar o link de novo no WhatsApp</a></div>`}
  return `<div id="aprovBox"><button class="btn primary full" data-act="aprovLink">Enviar orçamento para o cliente aprovar pelo link</button></div>`;
}

// ---------- Extras do serviço: peça, avaliação, assinatura, QR, comparação de fotos ----------
function secaoPeca(o){
  if(!['aprovado','andamento'].includes(o.status)||!pode('status'))return '';
  const k=carro(o.carroId),c=cliente(k.clienteId);
  if(o.peca)return `<div class="card aviso" style="display:flex;flex-direction:column;gap:8px"><b>Aguardando peça: ${h(o.peca.desc)}</b>
    <span class="small">Desde ${dataBR(o.peca.desde)}${o.peca.previsao?` · previsão de chegada ${dataBR(o.peca.previsao)}`:''}</span>
    <div class="btns"><button class="btn primary" data-act="pecaChegou">A peça chegou</button><a class="btn zap" href="${zapLink(c.tel,`Olá, ${c.nome.split(' ')[0]}! Aqui é da ${db.cfg.nome}. Seu ${k.modelo} está aguardando a peça (${o.peca.desc})${o.peca.previsao?', com previsão de chegada em '+dataBR(o.peca.previsao):''}. Avisamos assim que chegar.`)}" target="_blank" rel="noopener">Avisar cliente</a></div></div>`;
  if(st.pecaForm===o.id)return `<div class="card" style="display:flex;flex-direction:column;gap:10px"><b>Aguardando peça</b>
    <div class="fields"><label class="span">Qual peça?<input id="pecaDesc" placeholder="Ex.: amortecedor dianteiro"></label><label class="span">Previsão de chegada<input id="pecaPrev" type="date"></label></div>
    <div class="btns"><button class="btn" data-act="pecaCancelar">Cancelar</button><button class="btn primary" data-act="pecaSalvar">Salvar</button></div></div>`;
  return `<button class="btn ghost full" data-act="pecaAbrir">Marcar como aguardando peça</button>`;
}
function secaoAvaliacao(o){
  if(o.status!=='entregue')return '';
  const k=carro(o.carroId),c=cliente(k.clienteId),l=db.cfg.linkGoogle;
  if(!l)return pode('ajustes')?`<p class="sub small">Coloque o link de avaliação no Google em Ajustes para pedir avaliações aos clientes.</p>`:'';
  return `<a class="btn full" href="${zapLink(c.tel,`Olá, ${c.nome.split(' ')[0]}! Obrigado por escolher a ${db.cfg.nome}. Se gostou do serviço no seu ${k.modelo}, deixa uma avaliação pra gente? Leva 1 minuto e ajuda muito: ${l}`)}" target="_blank" rel="noopener" data-act="avaliacaoPedida">Pedir avaliação no Google</a>`;
}
function secaoAssinatura(o){
  if(!['pronto','entregue'].includes(o.status))return '';
  return o.assinatura?`<button class="btn ghost full" data-act="assinar">Coletar a assinatura de novo</button>`:`<button class="btn full" data-act="assinar">Coletar assinatura do cliente na tela</button>`;
}
function visorAssinatura(){
  return `<div class="visor" role="dialog" aria-label="Assinatura do cliente"><div class="row between"><strong>Assinatura do cliente</strong><span class="small">Assine com o dedo</span></div>
    <canvas id="assinaturaCanvas" style="flex:1;min-height:0;width:100%;background:#fff;border-radius:10px;touch-action:none"></canvas>
    <div class="btns"><button class="btn" data-act="assinLimpar">Limpar</button><button class="btn primary" data-act="assinSalvar">Salvar assinatura</button></div>
    <button class="btn ghost" data-act="assinFechar">Cancelar</button></div>`;
}
let assinTracos=0;
function iniciarAssinatura(){
  const cv=document.getElementById('assinaturaCanvas');if(!cv||cv.dataset.ok)return;cv.dataset.ok=1;assinTracos=0;
  const r=cv.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);cv.width=Math.round(r.width*dpr);cv.height=Math.round(r.height*dpr);
  const ctx=cv.getContext('2d');ctx.scale(dpr,dpr);ctx.lineWidth=2.5;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#111';
  let des=false;const pos=e=>{const b=cv.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
  cv.addEventListener('pointerdown',e=>{des=true;cv.setPointerCapture(e.pointerId);const[x,y]=pos(e);ctx.beginPath();ctx.moveTo(x,y);assinTracos++});
  cv.addEventListener('pointermove',e=>{if(!des)return;const[x,y]=pos(e);ctx.lineTo(x,y);ctx.stroke()});
  cv.addEventListener('pointerup',()=>{des=false});cv.addEventListener('pointercancel',()=>{des=false});
}
function assinaturaPNG(){
  const cv=document.getElementById('assinaturaCanvas');const M=600,k=Math.min(1,M/cv.width),o=document.createElement('canvas');o.width=Math.round(cv.width*k);o.height=Math.round(cv.height*k);
  const x=o.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,o.width,o.height);x.drawImage(cv,0,0,o.width,o.height);return o.toDataURL('image/png');
}
function visorComparar(o){
  const fs=o.fotos||[],ent=fs.filter(f=>f.momento==='entrada'),sai=fs.filter(f=>f.momento==='saida'),n=Math.max(ent.length,sai.length);
  return `<div class="visor" role="dialog" aria-label="Antes e depois" style="overflow-y:auto"><div class="row between"><strong>Antes e depois</strong><button class="btn" data-act="compararFechar" style="min-height:40px">Fechar</button></div>
    ${Array.from({length:n},(_,i)=>`<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;flex:none">
      <figure style="margin:0"><figcaption class="small" style="color:#fff">Antes${ent[i]&&ent[i].legenda?' · '+h(ent[i].legenda):''}</figcaption>${ent[i]?`<img data-foto="${ent[i].id}" alt="Antes" style="width:100%;border-radius:8px">`:'<div class="small" style="color:#aaa">sem foto</div>'}</figure>
      <figure style="margin:0"><figcaption class="small" style="color:#fff">Depois${sai[i]&&sai[i].legenda?' · '+h(sai[i].legenda):''}</figcaption>${sai[i]?`<img data-foto="${sai[i].id}" alt="Depois" style="width:100%;border-radius:8px">`:'<div class="small" style="color:#aaa">sem foto</div>'}</figure></div>`).join('')}</div>`;
}
let qrLib=null;
function carregarQR(){if(window.qrcode)return Promise.resolve();if(qrLib)return qrLib;
  qrLib=new Promise((ok,erro)=>{const s=document.createElement('script');s.src='vendor/qrcode-generator-1.4.4.js';s.onload=ok;s.onerror=()=>{qrLib=null;erro(new Error('sem internet'))};document.head.appendChild(s)});return qrLib}
function visorQR(o){
  const k=carro(o.carroId),url=location.href.split('#')[0].split('?')[0]+'#os-'+o.id;let svg='<p class="small" style="color:#fff">Carregando…</p>';
  if(window.qrcode){const q=qrcode(0,'M');q.addData(url);q.make();svg=q.createSvgTag({cellSize:6,margin:2,scalable:true})}
  return `<div class="visor" role="dialog" aria-label="Etiqueta QR"><div class="row between"><strong>Etiqueta do carro</strong><button class="btn" data-act="qrFechar" style="min-height:40px">Fechar</button></div>
    <div class="paper etiqueta" style="text-align:center;display:flex;flex-direction:column;align-items:center;gap:8px;max-width:340px;margin:0 auto">
      <div style="width:220px;max-width:100%">${svg}</div>${placaHTML(k.placa)}<b>${h(k.modelo)} · Nº ${nOS(o.num)}</b><span class="small">${h(db.cfg.nome)} · aponte a câmera para abrir o serviço no app</span></div>
    <button class="btn primary" data-act="qrMarklife">Imprimir na Marklife (enviar imagem)</button>
    <button class="btn" data-act="qrImprimir">Imprimir em impressora comum</button>
    <p class="small" style="color:#fff;margin:0;text-align:center">Na Marklife: escolha o app Marklife na lista (ou abra a imagem salva no app) e use etiqueta 50 × 30 mm.</p></div>`;
}
// Etiqueta como imagem preto e branco de 50 × 30 mm (8 pontos por mm), para impressoras térmicas que imprimem pelo próprio app, como a Marklife.
function etiquetaPNG(o){
  const k=carro(o.carroId)||{},url=location.href.split('#')[0].split('?')[0]+'#os-'+o.id;
  const W=400,H=240,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  g.fillStyle='#fff';g.fillRect(0,0,W,H);g.fillStyle='#000';
  const q=qrcode(0,'M');q.addData(url);q.make();const n=q.getModuleCount(),lado=216,cel=Math.floor(lado/n),x0=12+Math.floor((lado-cel*n)/2),y0=Math.floor((H-cel*n)/2);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))g.fillRect(x0+x*cel,y0+y*cel,cel,cel);
  const tx=240;let larg=W-tx-8;
  const caber=(t,peso,tam)=>{let s=tam;do{g.font=`${peso} ${s}px Arial, sans-serif`;s--}while(g.measureText(t).width>larg&&s>10);return t};
  g.lineWidth=4;g.strokeRect(tx,26,larg,60);g.textBaseline='middle';g.textAlign='center';
  const l0=larg;larg-=20;g.fillText(caber(k.placa||'SEM PLACA','bold',38),tx+l0/2,57);larg=l0;
  g.textAlign='left';g.textBaseline='alphabetic';
  g.fillText(caber(k.modelo||'','bold',24),tx,124);
  g.fillText(caber('Serviço nº '+nOS(o.num),'bold',24),tx,160);
  g.fillText(caber(db.cfg.nome||'','normal',18),tx,200);
  g.fillText(caber(db.cfg.tel||'','normal',18),tx,224);
  return new Promise(res=>c.toBlob(res,'image/png'));
}
async function enviarEtiqueta(o){
  const b=await etiquetaPNG(o),k=carro(o.carroId)||{},nome=`etiqueta-${(k.placa||'carro').toLowerCase()}-${nOS(o.num)}.png`,f=new File([b],nome,{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:'Etiqueta '+(k.placa||'')});return}catch(e){if(e.name==='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=nome;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  toast('Imagem salva. Abra no app Marklife para imprimir');
}
function abrirPorEndereco(){const m=location.hash.match(/^#os-([A-Za-z0-9]+)$/);if(m&&db.os.some(o=>o.id===m[1])&&!(temEquipe()&&!atual())){st={...st,view:'osDoc',osId:m[1],pilha:[{view:'os',filtro:st.filtro,pilha:[]}]};history.replaceState(null,'',location.pathname+location.search);render()}}
addEventListener('hashchange',abrirPorEndereco);

// Erros do app ficam registrados (últimos 20) para o suporte; com a nuvem, vão para o painel do desenvolvedor.
const ERRK=chave('vaz-erros');
function registrarErro(msg){try{const l=JSON.parse(localStorage.getItem(ERRK)||'[]');l.push({quando:new Date().toISOString(),versao:APP_VERSAO,msg:String(msg).slice(0,300),tela:st&&st.view});localStorage.setItem(ERRK,JSON.stringify(l.slice(-20)))}catch(e){}}
addEventListener('error',e=>registrarErro((e.message||'erro')+(e.filename?' @'+e.filename.split('/').pop()+':'+e.lineno:'')));
addEventListener('unhandledrejection',e=>registrarErro('Promessa: '+((e.reason&&e.reason.message)||e.reason)));

// Lembrete por quilometragem: estima o km atual pela média de uso do carro.
function kmEstimado(k){
  const ls=db.os.filter(o=>o.carroId===k.id&&Number(o.km)).map(o=>({d:new Date((o.entregueEm||o.data).slice(0,10)+'T12:00:00'),km:Number(o.km)})).sort((a,b)=>a.d-b.d);
  if(ls.length<2)return null;const a=ls[0],b=ls[ls.length-1],dias=(b.d-a.d)/864e5;if(dias<20||b.km<=a.km)return null;
  return Math.round(b.km+((b.km-a.km)/dias)*((Date.now()-b.d)/864e5));
}

// ---------- Agenda ----------
const AG_STATUS={marcado:'Marcado',chegou:'Chegou',faltou:'Faltou'};
const DIAS_SEM=['dom','seg','ter','qua','qui','sex','sáb'];
const isoDia=n=>{const d=new Date();d.setDate(d.getDate()+n);d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,10)};
const agHoje=()=>(db.agenda||[]).filter(a=>a.data===hoje()&&a.status==='marcado');
function formAgenda(a){
  const op=db.carros.map(k=>{const c=cliente(k.clienteId);return `<option value="${k.id}">${h(k.placa)} · ${h(k.modelo)} · ${h(c?.nome)}</option>`}).join('');
  return `<div class="card" id="formAg" style="display:flex;flex-direction:column;gap:10px"><strong>${a.id?'Editar agendamento':'Novo agendamento'}</strong>
    ${a.id?'':`<label>Cliente já cadastrado (opcional)<select id="agCarro"><option value="">Cliente novo ou digitar</option>${op}</select></label>`}
    <div class="fields"><label>Data<input id="agData" type="date" value="${h(a.data||st.agDia||hoje())}"></label><label>Hora<input id="agHora" type="time" value="${h(a.hora||'08:00')}"></label>
    <label class="span">Nome<input id="agNome" value="${h(a.nome||'')}"></label><label>WhatsApp<input id="agTel" inputmode="tel" value="${h(a.tel||'')}"></label>
    <label>Placa<input id="agPlaca" value="${h(a.placa||'')}" style="text-transform:uppercase"></label><label class="span">Carro<input id="agVeic" value="${h(a.veiculo||'')}" placeholder="Ex.: Gol 2015"></label>
    <label class="span">Serviço<input id="agServ" value="${h(a.servico||'')}" placeholder="Ex.: revisão, troca de óleo"></label><label class="span">Observação<input id="agObs" value="${h(a.obs||'')}"></label></div>
    <div id="agMsg"></div><div class="btns"><button class="btn" data-act="agCancelar">Cancelar</button><button class="btn primary" data-act="agSalvar">Salvar</button></div>
    ${a.id?'<div id="agApagar"><button class="btn ghost danger full" data-act="agPedirApagar">Apagar agendamento</button></div>':''}</div>`;
}
function vAgenda(){
  setTitulo('Agenda');db.agenda=db.agenda||[];
  const dia=st.agDia||hoje(),pode2=pode('orcamento');
  const cont=d=>(db.agenda||[]).filter(a=>a.data===d&&a.status!=='faltou').length;
  const chips=[0,1,2,3,4,5,6].map(n=>{const d=isoDia(n),dt=new Date(d+'T12:00:00');return `<button class="chip" data-act="agDia" data-v="${d}" aria-pressed="${d===dia}">${n===0?'Hoje':n===1?'Amanhã':DIAS_SEM[dt.getDay()]+' '+dt.getDate()}${cont(d)?` <small>(${cont(d)})</small>`:''}</button>`}).join('');
  const ls=(db.agenda||[]).filter(a=>a.data===dia).sort((a,b)=>a.hora.localeCompare(b.hora));
  return `<div class="chips" role="group" aria-label="Dia">${chips}</div>
  <label>Outro dia<input type="date" id="agOutro" value="${h(dia)}"></label>
  ${st.agEdit?formAgenda(st.agEdit):(pode2?'<button class="btn primary full" data-act="agNovo">+ Agendar horário</button>':'')}
  ${ls.length?ls.map(a=>`<div class="card" style="display:flex;flex-direction:column;gap:8px;${a.status==='faltou'?'opacity:.6':''}">
    <div class="row between"><span class="total">${h(a.hora)}</span><span class="pill ${a.status==='chegou'?'st-pronto':a.status==='faltou'?'st-entregue':'st-aprovado'}">${AG_STATUS[a.status]}</span></div>
    <div class="row">${a.placa?placaHTML(a.placa):''}<div class="grow"><strong>${h(a.nome)}</strong><div class="small muted">${h(a.veiculo||'')}${a.tel?' · '+h(a.tel):''}</div></div></div>
    <div>${h(a.servico||'')}${a.obs?` <span class="small muted">· ${h(a.obs)}</span>`:''}</div>
    ${pode2&&a.status==='marcado'?`<div class="btns"><button class="btn primary" data-act="agChegou" data-id="${a.id}">Chegou: criar orçamento</button>${a.tel?`<a class="btn zap" href="${zapLink(a.tel,`Olá, ${a.nome.split(' ')[0]}! Aqui é da ${db.cfg.nome}. Confirmando seu horário ${a.data===hoje()?'hoje':'em '+dataBR(a.data)} às ${a.hora}${a.servico?' para '+a.servico:''}. Pode confirmar?`)}" target="_blank" rel="noopener">Confirmar</a>`:''}</div>
      <div class="btns"><button class="btn ghost" data-act="agFaltou" data-id="${a.id}">Faltou</button><button class="btn ghost" data-act="agEditar" data-id="${a.id}">Editar</button></div>`:''}
    ${a.osId&&db.os.some(o=>o.id===a.osId)?`<button class="btn ghost" data-act="abrirOS" data-id="${a.osId}">Ver serviço nº ${nOS(db.os.find(o=>o.id===a.osId).num)}</button>`:''}</div>`).join(''):`<div class="empty">Nenhum horário marcado para ${dia===hoje()?'hoje':dataBR(dia)}.</div>`}`;
}

// ---------- Acompanhamento do carro pelo cliente ----------
const Rastreio=(()=>{
  const link=t=>new URL('acompanhar/?t='+t,location.href.split('#')[0].split('?')[0]).href;
  const token=()=>[...crypto.getRandomValues(new Uint8Array(18))].map(b=>b.toString(16).padStart(2,'0')).join('');
  const publicado={};
  function dados(o){const k=carro(o.carroId)||{};return{oficina:db.cfg.nome,num:nOS(o.num),veiculo:`${k.modelo||''} ${k.ano||''}`.trim(),placa:k.placa||'',status:o.status,peca:o.peca?{desc:o.peca.desc,previsao:o.peca.previsao?dataBR(o.peca.previsao):''}:null,pix:o.status==='pronto'&&pixDaOS(o)?{cc:pixDaOS(o).cc,valor:brl(pixDaOS(o).valor)}:null}}
  const assinatura=o=>o.status+'|'+(o.peca?o.peca.desc+o.peca.previsao:'')+'|'+((pixDaOS(o)||{}).cc||'');
  async function criar(o){const t=token();await Nuvem.api('/rest/v1/rastreios',{metodo:'POST',prefer:'return=minimal',corpo:{token:t,os_id:o.id,dados:dados(o)}});o.rastreio={token:t};publicado[o.id]=assinatura(o);registrar(o,'Link de acompanhamento criado');save();return link(t)}
  function verificar(){if(!Aprov.pronto())return;for(const o of db.os){if(!o.rastreio)continue;const a=assinatura(o);if(publicado[o.id]===a)continue;publicado[o.id]=a;
    Nuvem.api('/rest/v1/rastreios?on_conflict=token',{metodo:'POST',prefer:'resolution=merge-duplicates,return=minimal',corpo:{token:o.rastreio.token,os_id:o.id,dados:dados(o),atualizado_em:new Date().toISOString()}}).catch(()=>{delete publicado[o.id]})}}
  return{link,criar,verificar};
})();
function secaoRastreio(o){
  if(!['aprovado','andamento','pronto'].includes(o.status)||!pode('orcamento')||!Aprov.pronto())return '';
  const k=carro(o.carroId),c=cliente(k.clienteId);
  if(o.rastreio){const l=Rastreio.link(o.rastreio.token);return `<a class="btn full" href="${zapLink(c.tel,`Olá, ${c.nome.split(' ')[0]}! Acompanhe o seu ${k.modelo} aqui na ${db.cfg.nome}, a página se atualiza sozinha: ${l}`)}" target="_blank" rel="noopener">Enviar link de acompanhamento</a>`}
  return `<div id="rastBox"><button class="btn full" data-act="rastCriar">Criar link para o cliente acompanhar o carro</button></div>`;
}

// ---------- Envio dos erros do app para o painel do desenvolvedor ----------
async function enviarErros(){
  if(!Aprov.pronto())return;let l=[];try{l=JSON.parse(localStorage.getItem(ERRK)||'[]')}catch(e){}
  const novos=l.filter(e=>!e.env);if(!novos.length)return;
  try{await Nuvem.api('/rest/v1/erros',{metodo:'POST',prefer:'return=minimal',corpo:novos.map(e=>({quando:e.quando,versao:String(e.versao||'').slice(0,20),mensagem:String(e.msg||'erro').slice(0,300),tela:String(e.tela||'').slice(0,30)}))});
    novos.forEach(e=>e.env=1);localStorage.setItem(ERRK,JSON.stringify(l))}catch(e){}
}

// ---------- Primeiro acesso de uma oficina nova (link ...?nova=1) ----------
function primeiroAcesso(){
  if(TESTE||!new URLSearchParams(location.search).has('nova'))return;
  history.replaceState(null,'',location.pathname+location.hash);
  const temDados=!db.cfg.demo&&(db.os.length||db.clientes.length);
  if(temDados){toast('Este celular já tem uma oficina cadastrada.');return}
  limparTodasAsFotos();
  db={cfg:{...JSON.parse(JSON.stringify(OFICINA_INICIAL)),nome:'',tel:'',end:'',dono:'',logo:'',semLogoPadrao:true,demo:false,seq:0,cor:'ambar'},clientes:[],carros:[],os:[],equipe:[],agenda:[]};
  save();st={view:'config',filtro:'abertas',pilha:[]};render();
  toast('Bem-vindo! Comece pelo nome, telefone e logo da oficina.');
}

// ---------- Gestão (só o dono) ----------
const MESES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
function dataEntrega(o){if(o.entregueEm)return o.entregueEm.slice(0,10);const hh=(o.historico||[]).filter(x=>/Entregue/.test(x.acao)).pop();return hh?hh.quando.slice(0,10):o.data}
function periodo(chave){const a=new Date(),y=a.getFullYear(),m=a.getMonth();const f=(yy,mm,dd)=>new Date(yy,mm,dd).toISOString().slice(0,10);
  if(chave==='passado')return{ini:f(y,m-1,1),fim:f(y,m,0),nome:'Mês passado'};
  if(chave==='tri')return{ini:f(y,m-2,1),fim:f(y,m+1,0),nome:'Últimos 3 meses'};
  if(chave==='ano')return{ini:f(y,0,1),fim:f(y,11,31),nome:'Este ano'};
  return{ini:f(y,m,1),fim:f(y,m+1,0),nome:'Este mês'}}
const soma=(o,t)=>o.itens.filter(i=>!t||i.tipo===t).reduce((s,i)=>s+(Number(i.qtd)||0)*(Number(i.valor)||0),0);
const curto=v=>v>=1000?'R$ '+(v/1000).toLocaleString('pt-BR',{maximumFractionDigits:1})+' mil':brl(v).replace(',00','');
function graficoMeses(){
  const a=new Date(),ms=[];for(let i=5;i>=0;i--){const d=new Date(a.getFullYear(),a.getMonth()-i,1);ms.push({k:d.toISOString().slice(0,7),n:MESES[d.getMonth()],v:0})}
  for(const o of db.os)if(o.status==='entregue'){const k=dataEntrega(o).slice(0,7),m=ms.find(x=>x.k===k);if(m)m.v+=totalOS(o)}
  const max=Math.max(...ms.map(m=>m.v),1),W=600,H=215,base=172,bw=64,gap=(W-40-bw*6)/5;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Faturamento dos últimos 6 meses: ${ms.map(m=>m.n+' '+brl(m.v)).join(', ')}" style="width:100%;height:auto;display:block">
    <line x1="20" x2="${W-20}" y1="${base}" y2="${base}" stroke="var(--line)"/>
    ${ms.map((m,i)=>{const x=20+i*(bw+gap),hgt=Math.round((m.v/max)*130),y=base-hgt,ult=i===5;return `<rect x="${x}" y="${y}" width="${bw}" height="${Math.max(hgt,m.v?2:0)}" rx="6" fill="${ult?'var(--accent)':'var(--idle-bg)'}" stroke="${ult?'var(--accent)':'var(--line)'}"/>
      <text x="${x+bw/2}" y="${y-8}" text-anchor="middle" font-size="19" font-weight="700" fill="var(--ink)">${m.v?curto(m.v):''}</text>
      <text x="${x+bw/2}" y="${base+28}" text-anchor="middle" font-size="19" fill="var(--muted)">${m.n}</text>`}).join('')}</svg>`;
}
function vGestao(){
  if(!pode('ajustes'))return telaBloqueio();
  Dono.renovar();setTitulo('Gestão');
  const pk=st.gPer||'mes',P=periodo(pk),dentro=d=>d>=P.ini&&d<=P.fim;
  const entregues=db.os.filter(o=>o.status==='entregue'&&dentro(dataEntrega(o)));
  const fat=entregues.reduce((s,o)=>s+totalOS(o),0),pecas=entregues.reduce((s,o)=>s+soma(o,'peca'),0),mao=entregues.reduce((s,o)=>s+soma(o,'mao'),0);
  const criados=db.os.filter(o=>dentro(o.data)),aprov=criados.filter(o=>o.status!=='orcamento').length;
  const prontos=db.os.filter(o=>o.status==='pronto'),aReceber=prontos.reduce((s,o)=>s+totalOS(o),0);
  const abertos=db.os.filter(o=>o.status==='orcamento'),vAb=abertos.reduce((s,o)=>s+totalOS(o),0);
  const carrosP=new Set(criados.map(o=>o.carroId)).size;
  const primeira={};for(const o of [...db.os].sort((a,b)=>a.data.localeCompare(b.data))){const k=carro(o.carroId);if(k&&!primeira[k.clienteId])primeira[k.clienteId]=o.data}
  const novosCli=Object.values(primeira).filter(dentro).length;
  // serviços mais feitos
  const top={};for(const o of entregues)for(const i of o.itens){const t=top[i.desc]||(top[i.desc]={n:0,v:0});t.n+=Number(i.qtd)||1;t.v+=(Number(i.qtd)||0)*(Number(i.valor)||0)}
  const topL=Object.entries(top).sort((a,b)=>b[1].v-a[1].v).slice(0,6);
  // por mecânico
  const mec={};for(const o of entregues){const k=o.mecanicoId||'_';const m=mec[k]||(mec[k]={n:0,mao:0});m.n++;m.mao+=soma(o,'mao')}
  const mecL=Object.entries(mec).sort((a,b)=>b[1].mao-a[1].mao);
  // placas
  const q=(st.gBusca||'').toUpperCase().replace(/[^A-Z0-9 ]/g,'');
  const placas=db.carros.map(k=>{const os=db.os.filter(o=>o.carroId===k.id),ent=os.filter(o=>o.status==='entregue');const c=cliente(k.clienteId)||{};
    return{k,c,vis:os.length,gasto:ent.reduce((s,o)=>s+totalOS(o),0),ult:os.map(o=>o.data).sort().pop()||''}})
    .filter(x=>!q||x.k.placa.includes(q.replace(/ /g,''))||(x.k.modelo||'').toUpperCase().includes(q)||(x.c.nome||'').toUpperCase().includes(q))
    .sort((a,b)=>b.gasto-a.gasto||b.ult.localeCompare(a.ult));
  const mostrar=st.gTodas?placas:placas.slice(0,8);
  const chips=[['mes','Este mês'],['passado','Mês passado'],['tri','3 meses'],['ano','Este ano']];
  return `<button class="btn full" data-act="irPrecos">Serviços e preços</button>
  <div class="chips" role="group" aria-label="Período">${chips.map(([v,l])=>`<button class="chip" data-act="gPer" data-v="${v}" aria-pressed="${pk===v}">${l}</button>`).join('')}</div>
  <p class="sub small">${h(P.nome)}: ${dataBR(P.ini)} a ${dataBR(P.fim)}</p>
  <div class="stats"><div class="stat"><b class="num">${curto(fat)}</b><span>Faturado (entregues)</span></div>
    <div class="stat"><b class="num">${entregues.length}</b><span>Carros entregues</span></div>
    <div class="stat"><b class="num">${curto(entregues.length?fat/entregues.length:0)}</b><span>Ticket médio</span></div></div>
  ${(()=>{const pgs=db.os.flatMap(o=>(o.pagamentos||[]).map(p=>({...p,o})));const rec=pgs.filter(p=>p.forma!=='fiado'&&dentro(p.data)).reduce((s2,p)=>s2+Number(p.valor),0);const fi=pgs.filter(p=>p.forma==='fiado');const venc=fi.filter(p=>p.venc&&p.venc<hoje());
    return `<div class="stats"><div class="stat"><b class="num">${curto(rec)}</b><span>Recebido no período</span></div><div class="stat"><b class="num">${curto(fi.reduce((s2,p)=>s2+Number(p.valor),0))}</b><span>Fiado a receber (${fi.length})</span></div><div class="stat" style="${venc.length?'border-color:var(--danger)':''}"><b class="num" style="${venc.length?'color:var(--danger)':''}">${venc.length}</b><span>Fiado vencido</span></div></div>`})()}
  <div class="stats"><div class="stat"><b class="num">${curto(aReceber)}</b><span>Pronto, a receber (${prontos.length})</span></div>
    <div class="stat"><b class="num">${curto(vAb)}</b><span>Orçamentos abertos (${abertos.length})</span></div>
    <div class="stat"><b class="num">${criados.length?Math.round(aprov/criados.length*100):0}%</b><span>Orçamentos aprovados</span></div></div>
  <div class="card small" style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
    <span>Peças: <b>${brl(pecas)}</b></span><span>Mão de obra: <b>${brl(mao)}</b></span>
    <span>Carros atendidos: <b>${carrosP}</b></span><span>Clientes novos: <b>${novosCli}</b></span></div>
  <h2>Faturamento por mês</h2><div class="card">${graficoMeses()}<p class="sub small" style="margin-top:6px">Soma dos serviços entregues em cada mês. Mês atual em destaque.</p></div>
  ${(()=>{const ac=(db.cfg.catalogo||[]).filter(c=>c.tipo==='peca'&&typeof c.estoque==='number'&&c.estoque<=(c.minimo??2));return ac.length?`<h2>Peças acabando</h2><div class="card aviso">${ac.map(c=>`<div class="row between"><span>${h(c.desc)}</span><b>${String(c.estoque).replace('.',',')} em estoque</b></div>`).join('')}<button class="btn full" style="margin-top:8px" data-act="irPrecos">Atualizar estoque</button></div>`:''})()}
  <h2>Serviços que mais faturam</h2><div class="card">${topL.length?`<div class="tbl" style="overflow-x:auto"><table class="perms"><thead><tr><th>Serviço ou peça</th><th>Qtd</th><th>Valor</th></tr></thead><tbody>${topL.map(([d,t])=>`<tr><td>${h(d)}</td><td class="num">${t.n}</td><td class="num">${brl(t.v)}</td></tr>`).join('')}</tbody></table></div>`:'<p class="sub">Nenhum serviço entregue neste período.</p>'}</div>
  ${temEquipe()?`<h2>Produção por mecânico</h2><div class="card">${mecL.length?`<table class="perms"><thead><tr><th>Mecânico</th><th>Carros</th><th>Mão de obra</th><th>Comissão</th></tr></thead><tbody>${mecL.map(([id,m])=>{const pct=Number(((db.equipe||[]).find(x=>x.id===id)||{}).comissao)||0;return `<tr><td>${id==='_'?'<span class="muted">Sem responsável</span>':h(nomeMembro(id))}</td><td class="num">${m.n}</td><td class="num">${brl(m.mao)}</td><td class="num">${pct?brl(m.mao*pct/100)+' ('+String(pct).replace('.',',')+'%)':'—'}</td></tr>`}).join('')}</tbody></table>`:'<p class="sub">Nenhum serviço entregue neste período.</p>'}</div>`:''}
  <h2>Placas e clientes</h2>
  <label>Buscar placa, carro ou cliente<input id="gBusca" data-gbusca="1" value="${h(st.gBusca||'')}" placeholder="Ex.: FQX ou Gol"></label>
  <div class="card"><div class="hist" style="gap:0">${mostrar.length?mostrar.map(x=>`<button class="pessoa" data-act="abrirCliente" data-id="${x.k.clienteId}" style="background:none;border:0;border-bottom:1px dashed var(--line);padding:10px 0">
    ${placaHTML(x.k.placa)}<div class="grow"><strong>${h(x.k.modelo)}</strong><div class="small muted">${h(x.c.nome||'')} · ${x.vis} visita(s)${x.ult?' · última '+dataBR(x.ult):''}</div></div><span class="num" style="font-weight:600">${brl(x.gasto)}</span></button>`).join(''):'<p class="sub">Nenhum carro encontrado.</p>'}</div>
    ${!st.gTodas&&placas.length>8?`<button class="btn ghost full" data-act="gTodas">Ver todas as ${placas.length} placas</button>`:''}</div>
  <button class="btn full" data-act="gCsv">Exportar planilha do período</button>`;
}
let nuvemPendente=null;
function secaoNuvem(){
  if(!Nuvem.ativo)return '';
  if(!Nuvem.conectado())return `<h2 id="nuvem">Backup na nuvem</h2>
  <div class="card" style="display:flex;flex-direction:column;gap:10px">
    <p class="sub">Guarda uma cópia dos dados na internet, sozinho, sempre que houver mudanças. Se perder o celular, é só entrar no aparelho novo e restaurar.</p>
    <div class="fields"><label class="span">E-mail<input id="nuvemEmail" type="email" autocomplete="username" inputmode="email" placeholder="oficina@email.com"></label>
    <label class="span">Senha<input id="nuvemSenha" type="password" autocomplete="current-password" placeholder="mínimo 6 caracteres"></label></div>
    <div id="nuvemMsg"></div>
    <div class="btns"><button class="btn" data-act="nuvemCriar">Criar conta</button><button class="btn primary" data-act="nuvemEntrar">Entrar</button></div>
  </div>`;
  if(Nuvem.bloqueado()&&Nuvem.decisao()==='sync')return `<h2 id="nuvem">Nuvem e sincronização</h2>
  <div class="card" style="display:flex;flex-direction:column;gap:10px">
    <p class="small"><b>Conectado:</b> ${h(Nuvem.email()||'')}</p>
    <div class="confirm"><b>Esta conta já tem dados na nuvem.</b><span>Este celular também tem dados (${db.os.length} serviço(s)). O que você quer fazer?</span>
      <button class="btn primary" data-act="syncUsarNuvem">Usar os dados da nuvem (apaga os deste celular)</button>
      <button class="btn" data-act="syncJuntar">Juntar: enviar os deste celular e receber os da nuvem</button></div></div>`;
  if(Nuvem.bloqueado()){const d=nuvemPendente&&nuvemPendente.dados,q=nuvemPendente&&new Date(nuvemPendente.criado_em);
    return `<h2 id="nuvem">Backup na nuvem</h2>
  <div class="card" style="display:flex;flex-direction:column;gap:10px">
    <p class="small"><b>Conectado:</b> ${h(Nuvem.email()||'')}</p>
    ${d?`<div class="confirm"><b>Encontramos uma cópia na nuvem de ${q.toLocaleDateString('pt-BR')} às ${q.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}.</b><span>Ela tem ${d.clientes.length} cliente(s), ${d.carros.length} carro(s) e ${d.os.length} serviço(s). Este celular tem ${db.os.length} serviço(s). O que você quer fazer?</span>
      <button class="btn primary" data-act="restaurarNuvem">Restaurar a cópia da nuvem neste celular</button>
      <button class="btn" data-act="manterLocal">Manter os dados deste celular e enviar para a nuvem</button></div>`
    :`<p class="sub">Há uma cópia na nuvem esperando sua decisão.</p><div id="nuvemRest"><button class="btn primary full" data-act="nuvemBuscar">Ver a cópia da nuvem</button></div>`}
  </div>`}
  const u=Nuvem.ultimoEnvio(),q=u?new Date(u):null;
  return `<h2 id="nuvem">Nuvem e sincronização</h2>
  <div class="card" style="display:flex;flex-direction:column;gap:10px">
    <p class="small"><b>Conectado:</b> ${h(Nuvem.email()||'')}</p>
    <p class="small"><b>Último envio:</b> ${q?`${q.toLocaleDateString('pt-BR')} às ${q.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}`:'ainda não enviado'}${Nuvem.enviando()?' · enviando…':''}</p>
    ${Nuvem.erro()?`<div class="confirm">${h(Nuvem.erro())}</div>`:''}
    ${Sync.ligado()?(()=>{const u2=Sync.ultimo(),q2=u2&&new Date(u2);return `<p class="small"><b>Sincronização:</b> ${!Sync.disponivel()?'<span style="color:var(--warn)">aguardando o banco (falta rodar o schema.sql)</span>':Sync.rodando()?'sincronizando…':q2?`ativa · última às ${q2.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}`:'ativa'}${Sync.pendentes()?` · ${Sync.pendentes()} alteração(ões) a enviar`:''}</p>
    ${Sync.erro()&&Sync.disponivel()?`<div class="confirm">${h(Sync.erro())}</div>`:''}${Sync.erroFotos()?`<div class="confirm">${h(Sync.erroFotos())}</div>`:''}
    <p class="sub small">Todos os celulares que entrarem nesta conta veem os mesmos carros, serviços, fotos e equipe. A cópia de segurança também é feita sozinha.</p>
    <button class="btn primary full" data-act="syncAgora">Sincronizar agora</button>`})()
    :`<p class="sub small">A cópia é enviada sozinha quando há internet. Ligue a sincronização para usar a mesma oficina em vários celulares.</p>
    <button class="btn primary full" data-act="syncLigar">Ligar sincronização entre celulares</button>`}
    <button class="btn full" data-act="nuvemEnviar">Enviar cópia agora</button>
    <div id="nuvemRest"><button class="btn full" data-act="nuvemBuscar">Restaurar da nuvem</button></div>
    <button class="btn ghost full" data-act="nuvemSair">Sair da conta</button>
  </div>`;
}
async function entregarArquivo(conteudo,nome,tipo){
  const blob=new Blob([conteudo],{type:tipo});
  try{const file=new File([blob],nome,{type:tipo});
    if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:nome});return true}}
  catch(e){if(e&&e.name==='AbortError')return false}
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=nome;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);return true;
}
async function salvarBackup(){
  const fotos={};let nf=0;
  for(const o of db.os)for(const f of (o.fotos||[])){const b=await FotoDB.get(f.id).catch(()=>null);if(b){fotos[f.id]=await blobParaDataURL(b);nf++}}
  if(nf)toast(`Preparando cópia com ${nf} foto(s)…`);
  const dados={app:'vaz-oficina',formato:2,criadoEm:new Date().toISOString(),dados:db,fotos};
  const ok=await entregarArquivo(JSON.stringify(dados),`levi-oficina-backup-${hoje()}.json`,'application/json');
  if(ok){db.cfg.ultimoBackup=new Date().toISOString();save();render();toast('Cópia de segurança salva')}
}
function csvServicos(filtro){
  const q=v=>{const t=String(v??'');return /[;"\n]/.test(t)?'"'+t.replace(/"/g,'""')+'"':t};
  const n=v=>(Number(v)||0).toFixed(2).replace('.',',');
  const cab=['Nº','Data','Situação','Cliente','WhatsApp','Placa','Veículo','Ano','Km','Reclamação','Itens','Peças (R$)','Mão de obra (R$)','Desconto (R$)','Total (R$)'];
  const linhas=[...db.os].filter(o=>!filtro||filtro(o)).sort((a,b)=>a.num-b.num).map(o=>{const k=carro(o.carroId)||{},c=cliente(k.clienteId)||{};
    const soma=t=>o.itens.filter(i=>i.tipo===t).reduce((s,i)=>s+(Number(i.qtd)||0)*(Number(i.valor)||0),0);
    return [nOS(o.num),dataBR(o.data),STATUS[o.status],c.nome,c.tel,k.placa,k.modelo,k.ano,o.km,o.relato,o.itens.map(i=>`${i.qtd}x ${i.desc}`).join(' | '),n(soma('peca')),n(soma('mao')),n(o.desconto),n(totalOS(o))].map(q).join(';')});
  return '\ufeff'+[cab.join(';'),...linhas].join('\r\n');
}
let restauracaoPendente=null;
function lerBackup(file){
  const rd=new FileReader();
  rd.onload=()=>{const box=document.getElementById('restaurar');
    try{const j=JSON.parse(rd.result),d=j&&j.dados;
      if(!j||j.app!=='vaz-oficina'||!d||typeof d.cfg!=='object'||!Array.isArray(d.clientes)||!Array.isArray(d.carros)||!Array.isArray(d.os))throw new Error('formato');
      restauracaoPendente={d,fotos:(j.fotos&&typeof j.fotos==='object')?j.fotos:{}};const nf=Object.keys(restauracaoPendente.fotos).length;
      box.innerHTML=`<div class="confirm"><b>Restaurar a cópia de ${h(dataBR(String(j.criadoEm||'').slice(0,10)))}?</b>
        <span>O arquivo tem ${d.clientes.length} cliente(s), ${d.carros.length} carro(s), ${d.os.length} serviço(s) e ${nf} foto(s). Os dados atuais deste celular (${db.os.length} serviço(s)) serão substituídos.</span>
        <div class="btns"><button class="btn" data-act="cancelarRestaurar">Cancelar</button><button class="btn danger" data-act="restaurar">Restaurar</button></div></div>`;
    }catch(e){box.insertAdjacentHTML('afterbegin','<div class="confirm"><b>Esse arquivo não é uma cópia do app da oficina.</b>Escolha o arquivo que começa com "levi-oficina-backup".</div>')}
  };
  rd.onerror=()=>toast('Não consegui ler o arquivo');
  rd.readAsText(file);
}

function render(){
  const app=document.getElementById('app');
  const tabs={os:'os',osEdit:'os',osDoc:'os',pedidos:'os',clientes:'clientes',cliente:'clientes',lembretes:'lembretes',gestao:'gestao',precos:'config',agenda:'agenda',config:'config'};
  document.querySelectorAll('nav.tabs button').forEach(b=>{if(b.dataset.tab===tabs[st.view])b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  document.getElementById('back').hidden=!st.pilha.length;
  const precisaQuem=temEquipe()&&!atual();
  document.getElementById('fab').hidden=st.view!=='os'||precisaQuem||!pode('orcamento');
  const qb=document.getElementById('quemBtn'),u=atual();qb.hidden=!u;if(u)qb.textContent=`${u.nome} · ${CARGOS[u.cargo]}`;
  document.querySelector('nav.tabs').hidden=precisaQuem;
  document.querySelector('[data-tab=gestao]').hidden=temEquipe()?!(atual()&&atual().cargo==='dono'):false;
  const lb=lembretes().filter(x=>x.vencido).length,bd=document.getElementById('badge');bd.hidden=!lb;bd.textContent=lb;
  const V={os:vLista,osEdit:vEditor,osDoc:vDoc,pedidos:vPedidos,clientes:vClientes,cliente:vCliente,lembretes:vLembretes,gestao:vGestao,precos:vPrecos,agenda:vAgenda,config:vConfig};
  app.innerHTML=precisaQuem?vQuem():V[st.view]();
  hidratarFotos();iniciarAssinatura();
}
const setTitulo=t=>{aplicarMarca();document.getElementById('titulo').textContent=t};


// ---------- Pix direto na conta da oficina (padrão BR Code do Banco Central, sem gateway e sem taxa) ----------
const PIX_TIPOS={cpf:'CPF ou CNPJ',cel:'Celular',email:'E-mail',aleatoria:'Chave aleatória'};
const pixTexto=(t,n)=>String(t||'').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^A-Za-z0-9 ]/g,'').replace(/\s+/g,' ').trim().toUpperCase().slice(0,n);
function pixChave(cf=db.cfg){const v=String(cf.pixChave||'').trim();if(!v)return '';
  if(cf.pixTipo==='cel'){let d=v.replace(/\D/g,'');if(d.length<=11)d='55'+d;return '+'+d}
  if(cf.pixTipo==='cpf')return v.replace(/\D/g,'');
  if(cf.pixTipo==='email')return v.toLowerCase();
  return v}
function pixCRC(s){let c=0xFFFF;for(let i=0;i<s.length;i++){c^=s.charCodeAt(i)<<8;for(let j=0;j<8;j++)c=c&0x8000?((c<<1)^0x1021)&0xFFFF:(c<<1)&0xFFFF}return c.toString(16).toUpperCase().padStart(4,'0')}
const pixCampo=(id,v)=>id+String(v.length).padStart(2,'0')+v;
// Texto "Pix copia e cola" (o mesmo que vai dentro do QR Code)
function pixCopiaCola(valor,txid,cf=db.cfg){const k=pixChave(cf);if(!k)return '';
  const conta=pixCampo('00','BR.GOV.BCB.PIX')+pixCampo('01',k);
  const nome=pixTexto(cf.pixNome||cf.nome,25)||'OFICINA',cidade=pixTexto(cf.pixCidade||'Sao Miguel Arcanjo',15)||'BRASIL';
  const tx=String(txid||'').replace(/[^A-Za-z0-9]/g,'').slice(0,25)||'***';
  const s=pixCampo('00','01')+pixCampo('26',conta)+pixCampo('52','0000')+pixCampo('53','986')+(Number(valor)>0?pixCampo('54',Number(valor).toFixed(2)):'')
    +pixCampo('58','BR')+pixCampo('59',nome)+pixCampo('60',cidade)+pixCampo('62',pixCampo('05',tx))+'6304';
  return s+pixCRC(s)}
const pixDaOS=o=>{const v=livreDe(o);return v>0&&pixChave()?{valor:v,cc:pixCopiaCola(v,(db.cfg.sigla||'OS')+nOS(o.num))}:null};
function visorPix(o){
  const p=pixDaOS(o);if(!p)return '';const k=carro(o.carroId)||{},c=cliente(k.clienteId)||{};let svg='<p class="small">Carregando o QR Code…</p>';
  if(window.qrcode){const q=qrcode(0,'M');q.addData(p.cc);q.make();svg=q.createSvgTag({cellSize:6,margin:2,scalable:true})}
  return `<div class="visor" role="dialog" aria-label="Cobrar com Pix" style="overflow:auto"><div class="row between"><strong>Cobrar com Pix</strong><button class="btn" data-act="pixFechar" style="min-height:40px">Fechar</button></div>
    <div class="paper" style="text-align:center;display:flex;flex-direction:column;align-items:center;gap:8px;max-width:360px;width:100%;margin:0 auto">
      <div style="width:220px;max-width:100%">${svg}</div><b style="font-size:1.7rem">${brl(p.valor)}</b>
      <span class="small">${h(db.cfg.pixNome||db.cfg.nome)} · Serviço nº ${nOS(o.num)}</span>
      <span class="small">O cliente aponta a câmera do app do banco para o QR, ou cola o código abaixo em "Pix copia e cola".</span>
      <textarea id="pixCC" readonly rows="4" style="width:100%;font-size:.72rem;word-break:break-all">${h(p.cc)}</textarea></div>
    <button class="btn primary" data-act="pixCopiar">Copiar o código Pix</button>
    ${c.tel?`<a class="btn" style="background:#1f9d55;color:#fff;border-color:#1f9d55" href="${zapLink(c.tel,p.cc)}" target="_blank" rel="noopener">Mandar só o código no WhatsApp (fácil de copiar)</a>`:''}
    <p class="small" style="color:#fff;text-align:center;margin:0">Quando o Pix cair na conta, registre o pagamento com a forma "Pix".</p></div>`}
