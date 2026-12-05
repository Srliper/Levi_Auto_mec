// Ações dos botões e início do app (precisa ser o último arquivo).
// Os arquivos js/ são carregados em ordem pelo index.html e compartilham as mesmas variáveis.
// ---------- ações ----------
function novaOS(){ir('osEdit',{draft:{id:null,num:null,carroId:'',data:hoje(),km:'',relato:'',status:'orcamento',desconto:0,obs:'',itens:[{tipo:'peca',desc:'',qtd:1,valor:''}],novo:{}}})}
function salvarOS(){
  const o=st.draft,err=document.getElementById('erro');
  const falha=m=>{err.innerHTML=`<div class="confirm">${h(m)}</div>`;err.scrollIntoView({block:'center'})};
  if(!o.carroId)return falha('Escolha o carro ou cadastre um novo.');
  if(o.carroId==='novo'){
    const n=o.novo||{};if(!n.nome||!n.placa||!n.modelo)return falha('Preencha nome do cliente, placa e modelo.');
    const c={id:uid(),nome:n.nome.trim(),tel:n.tel||''};const k={id:uid(),clienteId:c.id,placa:n.placa.toUpperCase().replace(/[^A-Z0-9]/g,''),modelo:n.modelo.trim(),ano:n.ano||'',cor:''};
    db.clientes.push(c);db.carros.push(k);o.carroId=k.id;
  }
  if(!o.relato)return falha('Escreva o que o cliente reclamou.');
  o.itens=o.itens.filter(i=>i.desc).map(i=>({...i,qtd:Number(String(i.qtd).replace(',','.'))||1,valor:Number(String(i.valor).replace(',','.'))||0}));
  if(!pode('desconto')){const orig=o.id&&db.os.find(x=>x.id===o.id);o.desconto=orig?orig.desconto:0}
  o.desconto=Number(String(o.desconto).replace(',','.'))||0;o.km=soDig(o.km);
  delete o.novo;
  if(o.status==='entregue'&&!o.entregueEm){o.entregueEm=new Date().toISOString();baixarEstoque(o)}if(o.status!=='entregue')delete o.entregueEm;
  if(o.aprovacao&&!o.aprovacao.decisao&&o.status==='orcamento'){delete o.aprovacao;toast('O orçamento mudou: envie um link de aprovação novo')}
  const pedidoId=st.pedidoOrigem;st.pedidoOrigem=null;
  const agId=st.agendaOrigem;st.agendaOrigem=null;
  const concluir=()=>{
    if(pedidoId)Pedidos.mudar(pedidoId,'convertido').catch(()=>{});
    if(agId){const ag=(db.agenda||[]).find(x=>x.id===agId);if(ag){ag.status='chegou';ag.osId=o.id}}
    save();st.pilha=[{view:'os',filtro:st.filtro,pilha:[]}];st.view='osDoc';st.osId=o.id;render();window.scrollTo(0,0);toast('Salvo');
  };
  if(o.id){registrar(o,'Serviço editado');db.os=db.os.map(x=>x.id===o.id?o:x);return concluir()}
  const criar=n=>{o.id=uid();o.num=n;db.cfg.seq=Math.max(db.cfg.seq||0,n);registrar(o,pedidoId?'Orçamento criado a partir do pedido do cliente':agId?'Orçamento criado a partir da agenda':'Orçamento criado');db.os.push(o);concluir()};
  const proximoLocal=()=>Math.max(db.cfg.seq||0,...db.os.map(x=>x.num||0))+1;
  // Com a nuvem, o número vem do servidor: dois celulares nunca repetem o mesmo número.
  if(Aprov.pronto()&&navigator.onLine){const b=document.querySelector('[data-act=salvarOS]');if(b){b.disabled=true;b.textContent='Salvando…'}
    Promise.race([Nuvem.api('/rest/v1/rpc/proximo_numero_os',{metodo:'POST',corpo:{minimo:proximoLocal()-1}}),new Promise((_,erro)=>setTimeout(()=>erro(new Error('tempo')),3000))])
      .then(n=>{n=Number(n);if(!(n>0))throw new Error('número');criar(n)}).catch(()=>criar(proximoLocal()))}
  else criar(proximoLocal());
}

document.addEventListener('click',e=>{
  const t=e.target.closest('[data-act],[data-tab]');if(!t)return;
  if(t.dataset.tab)return aba(t.dataset.tab);
  {const act=t.dataset.act;const prot={agNovo:'orcamento',agSalvar:'orcamento',agChegou:'orcamento',agApagar:'orcamento',rastCriar:'orcamento',apagar:'apagar',pedirApagar:'apagar',apagarFoto:'apagar',pedirApagarFoto:'apagar',zerar:'ajustes',reset:'ajustes',restaurar:'ajustes',restaurarNuvem:'ajustes',novaOS:'orcamento',editarOS:'orcamento',pgApagar:'apagar',pgRegistrar:'orcamento',pgReceber:'orcamento',aprovLink:'orcamento'}[act];
   if(prot&&!pode(prot)){toast(prot==='orcamento'?'Seu cargo não cria nem edita orçamentos':'Só o dono pode fazer isso');return}}
  const a=t.dataset.act;
  if(a==='back')voltar();
  else if(a==='novaOS')novaOS();
  else if(a==='filtro'){st.filtro=t.dataset.v;render()}
  else if(a==='abrirOS')ir('osDoc',{osId:t.dataset.id,fotoAberta:null});
  else if(a==='verFoto'){st.fotoAberta=t.dataset.id;render()}
  else if(a==='fecharFoto'){st.fotoAberta=null;render()}
  else if(a==='pedirApagarFoto'){document.getElementById('apagarFoto').outerHTML=`<div class="confirm" id="apagarFoto"><b>Apagar esta foto?</b>Não dá para desfazer.<div class="btns"><button class="btn" data-act="fecharFoto">Cancelar</button><button class="btn danger" data-act="apagarFoto">Apagar</button></div></div>`}
  else if(a==='apagarFoto'){const o=db.os.find(x=>x.id===st.osId);const id=st.fotoAberta;o.fotos=(o.fotos||[]).filter(f=>f.id!==id);registrar(o,'Foto apagada');Sync.apagarFoto(id);FotoDB.del(id).catch(()=>{});const u=fotoURL.get(id);if(u){URL.revokeObjectURL(u);fotoURL.delete(id)}st.fotoAberta=null;save();render();toast('Foto apagada')}
  else if(a==='enviarFotos'){enviarFotos(db.os.find(x=>x.id===st.osId))}
  else if(a==='abrirCliente')ir('cliente',{clienteId:t.dataset.id});
  else if(a==='editarOS'){const o=db.os.find(x=>x.id===st.osId);ir('osEdit',{draft:JSON.parse(JSON.stringify(o))})}
  else if(a==='avancar'){const o=db.os.find(x=>x.id===st.osId);o.status=ORDEM[ORDEM.indexOf(o.status)+1];registrar(o,'Status: '+STATUS[o.status]);if(o.status==='entregue'){o.entregueEm=new Date().toISOString();baixarEstoque(o)}if(o.status==='pronto')st.avisoPronto=o.id;save();render();toast(o.status==='pronto'?'Pronto! Tire as fotos de saída e avise o cliente':o.status==='entregue'&&saldoDe(o)>0&&!fiadoDe(o)?`Entregue · atenção: falta registrar ${brl(saldoDe(o))} de pagamento`:STATUS[o.status])}
  else if(a==='avisoFeito'){const o=db.os.find(x=>x.id===st.osId);registrar(o,'Cliente avisado que o carro está pronto');st.avisoPronto=null;save();setTimeout(render,300)}
  else if(a==='avisoFechar'){st.avisoPronto=null;render()}
  else if(a==='imprimir'){const o=db.os.find(x=>x.id===st.osId),k=carro(o.carroId),t0=document.title;document.title=`${o.status==='orcamento'?'Orcamento':o.status==='entregue'?'Comprovante':'OS'}-${nOS(o.num)}-${k.placa}`;window.print();setTimeout(()=>{document.title=t0},1000)}
  else if(a==='pgRegistrar'){const o=db.os.find(x=>x.id===st.osId),forma=document.getElementById('pgForma').value,valor=numBR(document.getElementById('pgValor').value),venc=document.getElementById('pgVenc').value,m=document.getElementById('pgMsg');
    if(!(valor>0)){m.innerHTML='<div class="confirm">Digite o valor recebido.</div>';return}
    if(valor>livreDe(o)+0.009){m.innerHTML=`<div class="confirm">O valor é maior do que falta (${brl(livreDe(o))}).</div>`;return}
    o.pagamentos=o.pagamentos||[];o.pagamentos.push({id:uid(),data:hoje(),forma,valor,venc:forma==='fiado'?venc:null});registrar(o,`Pagamento: ${FORMAS[forma]} ${brl(valor)}`);save();render();toast(forma==='fiado'?'Fiado registrado':'Pagamento registrado')}
  else if(a==='pgReceber'){const o=db.os.find(x=>x.id===st.osId),p=o.pagamentos[+t.dataset.i];p.forma='pix';p.data=hoje();p.venc=null;registrar(o,`Fiado recebido: ${brl(p.valor)}`);save();render();toast('Recebimento registrado')}
  else if(a==='pgApagar'){const o=db.os.find(x=>x.id===st.osId),p=o.pagamentos.splice(+t.dataset.i,1)[0];registrar(o,`Pagamento apagado: ${FORMAS[p.forma]} ${brl(p.valor)}`);save();render()}
  else if(a==='aprovLink'){const o=db.os.find(x=>x.id===st.osId);t.disabled=true;t.textContent='Gerando link…';
    Aprov.publicar(o).then(()=>{render();toast('Link pronto: toque em Enviar no WhatsApp')}).catch(e=>{document.getElementById('aprovBox').innerHTML=`<div class="confirm">${h(Nuvem.traduzir(e.message))}</div>`})}
  else if(a==='addCat'){const c=db.cfg.catalogo[+t.dataset.n];const v=st.draft.itens;if(v.length===1&&!v[0].desc&&!v[0].valor)v.pop();v.push({tipo:c.tipo,desc:c.desc,qtd:1,valor:c.valor});render();toast('Adicionado: '+c.desc)}
  else if(a==='rmCat'){db.cfg.catalogo.splice(+t.dataset.n,1);save();render()}
  else if(a==='addCatCfg'){const tipo=t.dataset.t||'mao';db.cfg.catalogo.push({tipo,desc:'',valor:0});st.pBusca='';save();render();const n=db.cfg.catalogo.length-1;document.querySelector(`input[data-cat="${n}"][data-k=desc]`)?.focus()}
  else if(a==='irPrecos'){ir('precos',{editPac:null})}
  else if(a==='addPac'){const p=db.cfg.pacotes[+t.dataset.n];const v=st.draft.itens;if(v.length===1&&!v[0].desc&&!v[0].valor)v.pop();(p.itens||[]).forEach(i=>v.push({tipo:i.tipo,desc:i.desc,qtd:Number(i.qtd)||1,valor:Number(i.valor)||0}));render();toast('Pacote adicionado: '+p.nome)}
  else if(a==='pacNovo'){st.editPac={nome:'',itens:[]};render();document.getElementById('formPac')?.scrollIntoView({block:'start'})}
  else if(a==='pacEditar'){st.editPac=JSON.parse(JSON.stringify(db.cfg.pacotes[+t.dataset.n]));st.editPac._n=+t.dataset.n;render();document.getElementById('formPac')?.scrollIntoView({block:'start'})}
  else if(a==='pacCancelar'){st.editPac=null;render()}
  else if(a==='pacRmItem'){st.editPac.itens.splice(+t.dataset.n,1);render();document.getElementById('formPac')?.scrollIntoView({block:'start'})}
  else if(a==='pacAddAvulso'){st.editPac.itens.push({tipo:'peca',desc:'',qtd:1,valor:0});render();document.getElementById('formPac')?.scrollIntoView({block:'start'})}
  else if(a==='pacSalvar'){const p=st.editPac,m=document.getElementById('pacMsg');p.nome=(p.nome||'').trim();p.itens=(p.itens||[]).filter(i=>String(i.desc).trim()).map(i=>({tipo:i.tipo,desc:String(i.desc).trim(),qtd:numBR(i.qtd)||1,valor:numBR(i.valor)}));
    if(!p.nome){m.innerHTML='<div class="confirm">Dê um nome ao pacote.</div>';return}if(!p.itens.length){m.innerHTML='<div class="confirm">Adicione pelo menos um item.</div>';return}
    db.cfg.pacotes=db.cfg.pacotes||[];const n=p._n;delete p._n;if(n!==undefined)db.cfg.pacotes[n]={...p,id:p.id||uid()};else db.cfg.pacotes.push({...p,id:uid()});st.editPac=null;save();render();toast('Pacote salvo')}
  else if(a==='pacPedirApagar'){document.getElementById('pacApagar').innerHTML='<div class="confirm"><b>Apagar este pacote?</b><div class="btns"><button class="btn" data-act="pacCancelar">Cancelar</button><button class="btn danger" data-act="pacApagar">Apagar</button></div></div>'}
  else if(a==='pacApagar'){db.cfg.pacotes.splice(st.editPac._n,1);st.editPac=null;save();render();toast('Pacote apagado')}
  else if(a==='rjVer'){const pct=numBR(document.getElementById('rjPct').value),alvo=document.getElementById('rjAlvo').value,arr=+document.getElementById('rjArred').value,m=document.getElementById('rjMsg');
    if(!pct||pct<-90||pct>300){m.innerHTML='<div class="confirm">Digite um percentual entre -90 e 300. Ex.: 10 para subir 10%.</div>';return}
    const novo=v=>{let x=v*(1+pct/100);if(arr)x=Math.round(x/arr)*arr;else x=Math.round(x*100)/100;return Math.max(0,x)};
    const alvos=db.cfg.catalogo.filter(c=>alvo==='todos'||c.tipo===alvo);st.reajuste={pct,alvo,arr};
    m.innerHTML=`<div class="confirm"><b>${alvos.length} preço(s) vão mudar ${pct>0?'+':''}${String(pct).replace('.',',')}%.</b><span>${alvos.slice(0,4).map(c=>`${h(c.desc)}: ${brl(c.valor)} → <b>${brl(novo(c.valor))}</b>`).join('<br>')}${alvos.length>4?'<br>…':''}</span><span class="small">Pacotes com esses itens também são reajustados.</span><div class="btns"><button class="btn" data-act="rjCancelar">Cancelar</button><button class="btn primary" data-act="rjAplicar">Aplicar reajuste</button></div></div>`}
  else if(a==='rjCancelar'){st.reajuste=null;render()}
  else if(a==='rjAplicar'&&st.reajuste){const {pct,alvo,arr}=st.reajuste;const novo=v=>{let x=v*(1+pct/100);if(arr)x=Math.round(x/arr)*arr;else x=Math.round(x*100)/100;return Math.max(0,x)};let n=0;
    for(const c of db.cfg.catalogo)if(alvo==='todos'||c.tipo===alvo){c.valor=novo(c.valor);n++}
    for(const p of (db.cfg.pacotes||[]))for(const i of (p.itens||[]))if(alvo==='todos'||i.tipo===alvo)i.valor=novo(i.valor);
    st.reajuste=null;save();render();toast(`${n} preço(s) reajustado(s)`)}
  else if(a==='cor'){db.cfg.cor=t.dataset.v;save();render()}
  else if(a==='tirarLogo'){db.cfg.logo='';save();render()}
  else if(a==='addItem'){st.draft.itens.push({tipo:t.dataset.t,desc:'',qtd:1,valor:''});render()}
  else if(a==='rmItem'){st.draft.itens.splice(+t.dataset.n,1);render()}
  else if(a==='salvarOS')salvarOS();
  else if(a==='pedirApagar'){document.getElementById('apagar').innerHTML=`<div class="confirm"><b>Apagar o serviço nº ${nOS(st.draft.num)}?</b>Não dá para desfazer.<div class="btns"><button class="btn" data-act="cancelarApagar">Cancelar</button><button class="btn danger" data-act="apagar">Apagar</button></div></div>`}
  else if(a==='cancelarApagar')render();
  else if(a==='apagar'){const ap=db.os.find(x=>x.id===st.draft.id);if(ap)apagarFotosDaOS(ap);db.os=db.os.filter(x=>x.id!==st.draft.id);save();aba('os');toast('Serviço apagado')}
  else if(a==='copiar'){const o=db.os.find(x=>x.id===st.osId);const txt=textoZap(o);
    const ok=()=>toast('Mensagem copiada');
    try{navigator.clipboard.writeText(txt).then(ok,()=>fallbackCopiar(txt))}catch(_){fallbackCopiar(txt)}}
  else if(a==='pedirReset'){document.getElementById('reset').innerHTML=`<div class="confirm"><b>Apagar tudo e voltar aos exemplos?</b><div class="btns"><button class="btn" data-act="cancelarReset">Cancelar</button><button class="btn danger" data-act="reset">Voltar aos exemplos</button></div></div>`}
  else if(a==='cancelarReset'||a==='cancelarZerar')render();
  else if(a==='pedirZerar'){document.getElementById('zerar').innerHTML=`<div class="confirm"><b>Apagar todos os clientes e serviços de exemplo?</b>Os dados da oficina (nome, telefone) continuam.<div class="btns"><button class="btn" data-act="cancelarZerar">Cancelar</button><button class="btn danger" data-act="zerar">Apagar exemplos</button></div></div>`}
  else if(a==='backup'){salvarBackup()}
  else if(a==='irAgenda'){aba('agenda')}
  else if(a==='irAjustes'){aba('config')}
  else if(a==='agDia'){st.agDia=t.dataset.v;st.agEdit=null;render()}
  else if(a==='agNovo'){st.agEdit={};render();document.getElementById('agNome')?.focus()}
  else if(a==='agEditar'){st.agEdit={...db.agenda.find(x=>x.id===t.dataset.id)};render()}
  else if(a==='agCancelar'){st.agEdit=null;render()}
  else if(a==='agSalvar'){const g=id=>document.getElementById(id).value.trim(),m=document.getElementById('agMsg');
    if(!g('agNome')){m.innerHTML='<div class="confirm">Digite o nome do cliente.</div>';return}if(!g('agData')||!g('agHora')){m.innerHTML='<div class="confirm">Escolha o dia e a hora.</div>';return}
    const e=st.agEdit,novo={...e,id:e.id||uid(),data:g('agData'),hora:g('agHora'),nome:g('agNome'),tel:g('agTel'),placa:g('agPlaca').toUpperCase().replace(/[^A-Z0-9]/g,''),veiculo:g('agVeic'),servico:g('agServ'),obs:g('agObs'),status:e.status||'marcado'};
    const conflito=db.agenda.find(x=>x.id!==novo.id&&x.data===novo.data&&x.hora===novo.hora&&x.status==='marcado');
    if(e.id)db.agenda=db.agenda.map(x=>x.id===e.id?novo:x);else db.agenda.push(novo);st.agEdit=null;st.agDia=novo.data;save();render();toast(conflito?`Salvo · atenção: ${conflito.nome} também está às ${novo.hora}`:'Horário agendado')}
  else if(a==='agPedirApagar'){document.getElementById('agApagar').innerHTML='<div class="confirm"><b>Apagar este agendamento?</b><div class="btns"><button class="btn" data-act="agCancelar">Cancelar</button><button class="btn danger" data-act="agApagar">Apagar</button></div></div>'}
  else if(a==='agApagar'){db.agenda=db.agenda.filter(x=>x.id!==st.agEdit.id);st.agEdit=null;save();render();toast('Agendamento apagado')}
  else if(a==='agFaltou'){const ag=db.agenda.find(x=>x.id===t.dataset.id);ag.status='faltou';save();render()}
  else if(a==='agChegou'){const ag=db.agenda.find(x=>x.id===t.dataset.id),k=ag.placa&&db.carros.find(c=>c.placa===ag.placa);st.agendaOrigem=ag.id;novaOS();
    Object.assign(st.draft,{relato:ag.servico||'',carroId:k?k.id:'novo',novo:k?{}:{nome:ag.nome,tel:ag.tel,placa:ag.placa,modelo:ag.veiculo}});render()}
  else if(a==='rastCriar'){const o=db.os.find(x=>x.id===st.osId);t.disabled=true;Rastreio.criar(o).then(()=>{render();toast('Link criado: toque em Enviar link de acompanhamento')}).catch(e=>{document.getElementById('rastBox').innerHTML=`<div class="confirm">${h(Nuvem.traduzir(e.message))}</div>`})}
  else if(a==='pecaAbrir'){st.pecaForm=st.osId;render();document.getElementById('pecaDesc')?.focus()}
  else if(a==='pecaCancelar'){st.pecaForm=null;render()}
  else if(a==='pecaSalvar'){const o=db.os.find(x=>x.id===st.osId),d=document.getElementById('pecaDesc').value.trim();if(!d){document.getElementById('pecaDesc').focus();return}o.peca={desc:d,previsao:document.getElementById('pecaPrev').value||null,desde:hoje()};registrar(o,'Aguardando peça: '+d);st.pecaForm=null;save();render();toast('Marcado como aguardando peça')}
  else if(a==='pecaChegou'){const o=db.os.find(x=>x.id===st.osId);registrar(o,'Peça chegou: '+o.peca.desc);delete o.peca;save();render();toast('Peça chegou')}
  else if(a==='avaliacaoPedida'){const o=db.os.find(x=>x.id===st.osId);registrar(o,'Avaliação no Google pedida ao cliente');save()}
  else if(a==='assinar'){st.assinar=st.osId;render()}
  else if(a==='assinFechar'){st.assinar=null;render()}
  else if(a==='assinLimpar'){const cv=document.getElementById('assinaturaCanvas');cv.getContext('2d').clearRect(0,0,cv.width,cv.height);assinTracos=0}
  else if(a==='assinSalvar'){if(!assinTracos){toast('Peça para o cliente assinar no quadro branco');return}const o=db.os.find(x=>x.id===st.osId);o.assinatura=assinaturaPNG();registrar(o,'Assinatura do cliente coletada');st.assinar=null;save();render();toast('Assinatura salva no documento')}
  else if(a==='comparar'){st.comparar=st.osId;render()}
  else if(a==='compararFechar'){st.comparar=null;render()}
  else if(a==='qrAbrir'){st.qr=st.osId;render();carregarQR().then(()=>{if(st.qr)render()}).catch(()=>toast('Sem internet para gerar o QR agora'))}
  else if(a==='qrFechar'){st.qr=null;render()}
  else if(a==='pixAbrir'){st.pix=st.osId;render();carregarQR().then(()=>{if(st.pix)render()}).catch(()=>toast('Sem internet para o QR: use o código copia e cola'))}
  else if(a==='pixFechar'){st.pix=null;render()}
  else if(a==='pixCopiar'){const txt=(document.getElementById('pixCC')||{}).value||'';try{navigator.clipboard.writeText(txt).then(()=>toast('Código Pix copiado'),()=>fallbackCopiar(txt))}catch(_){fallbackCopiar(txt)}}
  else if(a==='qrMarklife'){const o=db.os.find(x=>x.id===st.qr);if(o&&window.qrcode)enviarEtiqueta(o).catch(()=>toast('Não foi possível gerar a imagem'))}
  else if(a==='qrImprimir'){document.body.classList.add('so-etiqueta');window.print();setTimeout(()=>document.body.classList.remove('so-etiqueta'),1000)}
  else if(a==='irNuvem'){aba('config');setTimeout(()=>document.getElementById('nuvem')?.scrollIntoView({block:'start'}),60)}
  else if(a==='ditar'){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;const rec=new SR();rec.lang='pt-BR';rec.interimResults=false;t.textContent='Ouvindo… fale agora';
    rec.onresult=e=>{const txt=[...e.results].map(r=>r[0].transcript).join(' ');st.draft.relato=((st.draft.relato||'')+' '+txt).trim();const ta=document.querySelector('[data-f=relato]');if(ta)ta.value=st.draft.relato};
    rec.onend=()=>{t.textContent='Ditar a reclamação por voz'};rec.onerror=()=>toast('Não consegui ouvir. Verifique a permissão do microfone.');rec.start()}
  else if(a==='colarAbrir'){document.getElementById('colarPrecos').innerHTML=`<div style="display:flex;flex-direction:column;gap:8px;margin-top:10px">
      <label>Cole a lista (um serviço por linha: nome e preço)<textarea id="colarTexto" style="min-height:160px" placeholder="Troca de óleo e filtro 50&#10;Alinhamento 70,00&#10;Pastilha de freio (peça) R$ 160"></textarea></label>
      <p class="sub small">O número no fim de cada linha é o preço. Escreva "(peça)" nas linhas de peças; o resto vira mão de obra. Serviços com o mesmo nome têm o preço atualizado.</p>
      <div id="colarMsg"></div><div class="btns"><button class="btn" data-act="colarCancelar">Cancelar</button><button class="btn primary" data-act="colarAplicar">Aplicar preços</button></div></div>`;document.getElementById('colarTexto').focus()}
  else if(a==='colarCancelar'){render()}
  else if(a==='colarAplicar'){const linhas=document.getElementById('colarTexto').value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);let novos=0,atual=0;const ruins=[];
    db.cfg.catalogo=db.cfg.catalogo||[];
    for(const l of linhas){const m=l.match(/^(.*?)[\s;:\-–=|]*(?:R\$\s*)?(\d{1,3}(?:\.\d{3})*(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?)\s*(?:reais)?$/i);
      if(!m||!m[1].trim()){ruins.push(l);continue}
      let nome=m[1].trim(),tipo='mao';if(/\(?\bpe[çc]a\b\)?/i.test(nome)){tipo='peca';nome=nome.replace(/\s*\(?\bpe[çc]a\b\)?\s*/i,' ').trim()}
      const t=m[2];const valor=Number(t.includes(',')?t.replace(/\./g,'').replace(',','.'):t)||0;
      const ex=db.cfg.catalogo.find(c=>c.desc.toLowerCase()===nome.toLowerCase());if(ex){ex.valor=valor;ex.tipo=tipo;atual++}else{db.cfg.catalogo.push({tipo,desc:nome,valor});novos++}}
    if(!novos&&!atual){document.getElementById('colarMsg').innerHTML='<div class="confirm">Nenhuma linha com preço foi entendida. Use, por exemplo: Alinhamento 70</div>';return}
    save();render();toast(`${novos} serviço(s) novo(s) e ${atual} preço(s) atualizado(s)`+(ruins.length?` · ${ruins.length} linha(s) sem preço ignorada(s)`:''))}
  else if(a==='abrirPedidos'){ir('pedidos');Pedidos.lista().filter(p=>p.status==='novo').forEach(p=>Pedidos.mudar(p.id,'visto').catch(()=>{}))}
  else if(a==='pedidoOrcar'){const p=Pedidos.lista().find(x=>String(x.id)===t.dataset.id);const pl=(p.placa||'').toUpperCase().replace(/[^A-Z0-9]/g,'');const k=pl&&db.carros.find(c=>c.placa===pl);
    st.pedidoOrigem=p.id;novaOS();Object.assign(st.draft,{relato:p.problema,carroId:k?k.id:'novo',novo:k?{}:{nome:p.nome,tel:p.telefone,placa:pl,modelo:p.veiculo||''}});render()}
  else if(a==='pedidoPedirRecusa'){document.getElementById('rec'+t.dataset.id).innerHTML=`<div class="confirm"><b>Recusar este pedido?</b>Ele sai da lista. Avise o cliente pelo WhatsApp se quiser.<div class="btns"><button class="btn" data-act="pedidoCancelaRecusa">Cancelar</button><button class="btn danger" data-act="pedidoRecusar" data-id="${t.dataset.id}">Recusar</button></div></div>`}
  else if(a==='pedidoCancelaRecusa'){render()}
  else if(a==='pedidoRecusar'){Pedidos.mudar(Number(t.dataset.id),'recusado').then(()=>{render();toast('Pedido recusado')}).catch(e=>toast(Nuvem.traduzir(e.message)))}
  else if(a==='copiarLink'){const v=document.getElementById('linkPedido').value;try{navigator.clipboard.writeText(v).then(()=>toast('Link copiado'),()=>{document.getElementById('linkPedido').select();toast('Selecione e copie o link')})}catch(e){document.getElementById('linkPedido').select()}}
  else if(a==='irGestao'){aba('gestao')}
  else if(a==='gPer'){st.gPer=t.dataset.v;render()}
  else if(a==='gTodas'){st.gTodas=true;render()}
  else if(a==='gCsv'){const P=periodo(st.gPer||'mes');entregarArquivo(csvServicos(o=>o.data>=P.ini&&o.data<=P.fim||(o.status==='entregue'&&dataEntrega(o)>=P.ini&&dataEntrega(o)<=P.fim)),`levi-oficina-${P.ini}-a-${P.fim}.csv`,'text/csv').then(ok=>ok&&toast('Planilha exportada'))}
  else if(a==='trocarUsuario'){Dono.bloquear();sairUsuario();st.quemSel=null;st.view='os';st.pilha=[];render();window.scrollTo(0,0)}
  else if(a==='quemSel'){const p=equipe().find(x=>x.id===t.dataset.id);st.quemSel=p.id;render();setTimeout(()=>document.getElementById('quemPin')?.focus(),50)}
  else if(a==='quemVoltar'){st.quemSel=null;render()}
  else if(a==='quemEntrar'){const p=equipe().find(x=>x.id===st.quemSel);const pinEl=document.getElementById('quemPin'),lembrar=document.getElementById('quemLembrar').checked,msg=document.getElementById('quemMsg');
    const ok=()=>{definirAtual(p.id,lembrar);st.quemSel=null;st.filtro=ehEquipeDeOficina(p)?'meus':'abertas';render();toast('Olá, '+p.nome.split(' ')[0]+'!')};
    if(p.cargo==='dono'){Dono.entrar(pinEl.value).then(r=>{if(r.ok)ok();else msg.innerHTML=`<div class="confirm">${h(r.msg)}</div>`})}
    else if(p.pin&&p.pin.hash){hashPin(pinEl.value,p.pin.salt).then(hh=>{if(hh===p.pin.hash)ok();else msg.innerHTML='<div class="confirm">PIN incorreto.</div>'})}
    else ok()}
  else if(a==='membroNovo'){st.editMembro={cargo:'mecanico'};render();document.getElementById('formMembro')?.scrollIntoView({block:'center'})}
  else if(a==='membroEditar'){st.editMembro={...(db.equipe||[]).find(p=>p.id===t.dataset.id)};render();document.getElementById('formMembro')?.scrollIntoView({block:'center'})}
  else if(a==='membroCancelar'){st.editMembro=null;render()}
  else if(a==='membroAtivo'){const p=db.equipe.find(x=>x.id===t.dataset.id);p.ativo=p.ativo===false;save();render();toast(p.ativo?'Colaborador reativado':'Colaborador desativado')}
  else if(a==='membroSalvar'){const m=st.editMembro,msg=document.getElementById('mMsg');
    const nome=document.getElementById('mNome').value.trim(),cargo=document.getElementById('mCargo').value,tel=document.getElementById('mTel').value.trim();
    const pinEl=document.getElementById('mPin'),pin=pinEl?pinEl.value:'',semPin=document.getElementById('mSemPin')?.checked;
    if(!nome){msg.innerHTML='<div class="confirm">Digite o nome.</div>';return}
    if(pin&&!/^\d{4,8}$/.test(pin)){msg.innerHTML='<div class="confirm">O PIN precisa ter de 4 a 8 números.</div>';return}
    (async()=>{
      db.equipe=db.equipe||[];db.agenda=db.agenda||[];
      if(!db.equipe.some(p=>p.cargo==='dono'))db.equipe.push({id:uid(),nome:db.cfg.dono||'Dono',cargo:'dono',tel:db.cfg.tel||'',ativo:true});
      let alvo=m.id?db.equipe.find(p=>p.id===m.id):null;
      if(!alvo){alvo={id:uid(),ativo:true};db.equipe.push(alvo)}
      alvo.nome=nome;alvo.cargo=m.cargo==='dono'?'dono':cargo;alvo.tel=tel;{const cm=document.getElementById('mCom');if(cm)alvo.comissao=Math.max(0,Math.min(100,numBR(cm.value)))}
      if(semPin)alvo.pin=null;else if(pin){const salt=novoSal();alvo.pin={salt,hash:await hashPin(pin,salt)}}
      if(!atual()){const d=membroDono();if(d)definirAtual(d.id,false)}
      st.editMembro=null;save();render();toast('Equipe atualizada');
    })()}
  else if(a==='pinEntrar'){const v=document.getElementById('pinEntrar').value;Dono.entrar(v).then(r=>{if(r.ok){const d=membroDono();if(d)definirAtual(d.id,false);render();toast('Área do dono aberta')}else document.getElementById('pinMsg').innerHTML=`<div class="confirm">${h(r.msg)}</div>`})}
  else if(a==='pinBloquear'){Dono.bloquear();aba('os');toast('Área do dono trancada')}
  else if(a==='pinEsqueci'){document.getElementById('pinRec').innerHTML=`<div class="card" style="display:flex;flex-direction:column;gap:10px"><p class="sub">Digite o <b>código de recuperação</b> que apareceu quando o PIN foi criado. Ele remove o PIN. Sem o código, fale com o desenvolvedor.</p><label>Código de recuperação<input id="pinCodigo" autocomplete="off" maxlength="8" style="text-transform:uppercase"></label><div id="pinRecMsg"></div><button class="btn full" data-act="pinRecuperar">Remover PIN com o código</button></div>`}
  else if(a==='pinRecuperar'){Dono.recuperar(document.getElementById('pinCodigo').value).then(ok=>{if(ok){render();toast('PIN removido. Crie um novo em Ajustes.')}else document.getElementById('pinRecMsg').innerHTML='<div class="confirm">Código incorreto.</div>'})}
  else if(a==='pinCriar'||a==='pinSalvarTroca'){const a1=document.getElementById('pinNovo').value,a2=document.getElementById('pinNovo2').value,m=document.getElementById('pinCriarMsg');
    if(!/^\d{4,8}$/.test(a1)){m.innerHTML='<div class="confirm">O PIN precisa ter de 4 a 8 números.</div>';return}
    if(a1!==a2){m.innerHTML='<div class="confirm">Os dois PINs não são iguais.</div>';return}
    Dono.definir(a1).then(rec=>{render();const box=document.createElement('div');box.className='confirm';box.innerHTML=`<b>PIN criado. Anote o código de recuperação: <span style="font-family:var(--f-mono);font-size:1.2rem;letter-spacing:.1em">${h(rec)}</span></b><span>Guarde num lugar seguro (por exemplo, numa mensagem para você mesmo no WhatsApp). Ele serve para remover o PIN se você esquecer. Ele não aparece de novo.</span><button class="btn" data-act="fecharAviso">Anotei</button>`;document.getElementById('app').prepend(box);window.scrollTo(0,0)})}
  else if(a==='fecharAviso'){t.closest('.confirm').remove()}
  else if(a==='pinTrocar'){document.getElementById('pinRemover').outerHTML=`<div class="fields"><label>Novo PIN (4 a 8 números)<input id="pinNovo" type="password" inputmode="numeric" maxlength="8" autocomplete="new-password"></label><label>Repita o PIN<input id="pinNovo2" type="password" inputmode="numeric" maxlength="8" autocomplete="new-password"></label></div><div id="pinCriarMsg"></div><button class="btn primary full" data-act="pinSalvarTroca">Salvar novo PIN</button>`}
  else if(a==='pinPedirRemover'){document.getElementById('pinRemover').outerHTML=`<div class="confirm" id="pinRemover"><b>Remover o PIN?</b>Qualquer pessoa com o celular poderá mexer em preços e apagar serviços.<div class="btns"><button class="btn" data-act="cancelarPin">Cancelar</button><button class="btn danger" data-act="pinRemover">Remover</button></div></div>`}
  else if(a==='cancelarPin'){render()}
  else if(a==='pinRemover'){Dono.remover();render();toast('PIN removido')}
  else if(a==='nuvemEntrar'||a==='nuvemCriar'){const em=(document.getElementById('nuvemEmail').value||'').trim(),se=document.getElementById('nuvemSenha').value||'',msg=document.getElementById('nuvemMsg');
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){msg.innerHTML='<div class="confirm">Digite um e-mail válido.</div>';return}
    if(se.length<6){msg.innerHTML='<div class="confirm">A senha precisa ter pelo menos 6 caracteres.</div>';return}
    t.disabled=true;msg.innerHTML='<p class="sub small">Conectando…</p>';
    (a==='nuvemEntrar'?Nuvem.entrar(em,se).then(res=>{nuvemPendente=res&&res.tipo==='backup'?{dados:res.ult.dados,criado_em:res.ult.criado_em}:null;return 'ok'}):Nuvem.criarConta(em,se)).then(r=>{
      if(r==='confirmar'){msg.innerHTML='<div class="confirm"><b>Conta criada.</b>Abra o e-mail que o Supabase enviou, toque no link de confirmação e depois volte aqui e toque em "Entrar".</div>';t.disabled=false;return}
      render();toast(Nuvem.bloqueado()?'Conectado: escolha o que fazer com a cópia da nuvem':'Backup na nuvem ligado')}).catch(e=>{msg.innerHTML=`<div class="confirm">${h(Nuvem.traduzir(e.message))}</div>`;t.disabled=false})}
  else if(a==='nuvemEnviar'){t.disabled=true;Nuvem.enviar(true).then(()=>{render();toast(Nuvem.erro()?'Não enviou: '+Nuvem.erro():'Enviado para a nuvem')})}
  else if(a==='nuvemSair'){Nuvem.sair();render();toast('Saiu da conta da nuvem')}
  else if(a==='nuvemBuscar'){const box=document.getElementById('nuvemRest');box.innerHTML='<p class="sub small">Buscando a última cópia…</p>';
    Nuvem.buscarUltimo().then(b=>{if(!b){box.innerHTML='<div class="confirm">Ainda não há cópia na nuvem.</div>';return}
      const d=b.dados;if(!d||!Array.isArray(d.os)){box.innerHTML='<div class="confirm">A cópia da nuvem está em formato inválido.</div>';return}
      nuvemPendente={dados:d,criado_em:b.criado_em};const q=new Date(b.criado_em);
      box.innerHTML=`<div class="confirm"><b>Restaurar a cópia de ${q.toLocaleDateString('pt-BR')} às ${q.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}?</b><span>Tem ${d.clientes.length} cliente(s), ${d.carros.length} carro(s) e ${d.os.length} serviço(s). Os dados atuais deste celular serão substituídos. As fotos deste celular continuam.</span><div class="btns"><button class="btn" data-act="cancelarNuvem">Cancelar</button><button class="btn danger" data-act="restaurarNuvem">Restaurar</button></div></div>`})
    .catch(e=>{box.innerHTML=`<div class="confirm">${h(Nuvem.traduzir(e.message))}</div>`})}
  else if(a==='cancelarNuvem'){nuvemPendente=null;render()}
  else if(a==='syncAgora'){t.disabled=true;Sync.sincronizar().then(()=>{render();toast(Sync.erro()?'Não sincronizou: '+Sync.erro():'Sincronizado')})}
  else if(a==='syncUsarNuvem'){t.disabled=true;Nuvem.liberar();Sync.adotarRemoto().then(()=>{sairUsuario();aba('os');toast('Dados da nuvem carregados neste celular')}).catch(e=>toast(Nuvem.traduzir(e.message)))}
  else if(a==='syncJuntar'){Nuvem.liberar();Sync.iniciarComLocal();Sync.sincronizar().then(()=>{render();toast('Dados juntados e sincronizados')})}
  else if(a==='syncLigar'){t.disabled=true;Sync.estadoRemoto().then(async e=>{
      if(e==='indisponivel'){toast('O banco de sincronização ainda não foi criado (schema.sql).');render();return}
      if(e==='tem'&&!db.cfg.demo&&(db.os.length||db.clientes.length)){Nuvem.bloquearParaDecidir();render();return}
      if(e==='tem'){await Sync.adotarRemoto();sairUsuario();aba('os');toast('Dados da nuvem carregados neste celular');return}
      Sync.iniciarComLocal();await Sync.sincronizar();render();toast('Sincronização ligada')})}
  else if(a==='manterLocal'){nuvemPendente=null;Nuvem.liberar();Nuvem.enviar(true).then(()=>{render();toast(Nuvem.erro()?'Não enviou: '+Nuvem.erro():'Dados deste celular enviados para a nuvem')})}
  else if(a==='restaurarNuvem'&&nuvemPendente){const d=nuvemPendente.dados;nuvemPendente=null;db={...d,cfg:{...JSON.parse(JSON.stringify(OFICINA_INICIAL)),...d.cfg,demo:false}};Nuvem.liberar();save();aba('os');toast('Dados restaurados da nuvem')}
  else if(a==='planilha'){entregarArquivo(csvServicos(),`levi-oficina-servicos-${hoje()}.csv`,'text/csv').then(ok=>ok&&toast('Planilha exportada'))}
  else if(a==='irBackup'){aba('config');setTimeout(()=>document.getElementById('backup')?.scrollIntoView({block:'start'}),50)}
  else if(a==='cancelarRestaurar'){restauracaoPendente=null;render()}
  else if(a==='restaurar'&&restauracaoPendente){const {d,fotos}=restauracaoPendente;restauracaoPendente=null;(async()=>{await limparTodasAsFotos();for(const [id,u] of Object.entries(fotos)){try{await FotoDB.put(id,await dataURLParaBlob(u))}catch(e){}}db={...d,cfg:{...JSON.parse(JSON.stringify(OFICINA_INICIAL)),...d.cfg,demo:false,ultimoBackup:new Date().toISOString()}};save();aba('os');toast('Cópia restaurada')})()}
  else if(a==='zerar'){limparTodasAsFotos();db={cfg:{...db.cfg,seq:0,demo:false},clientes:[],carros:[],os:[]};save();aba('os');toast('Pronto! Comece cadastrando o primeiro serviço')}
  else if(a==='reset'){limparTodasAsFotos();db=seed();save();aba('os');toast('Dados de exemplo restaurados')}
});
function fallbackCopiar(txt){const ta=document.createElement('textarea');ta.value=txt;ta.style.cssText='width:100%;min-height:200px';const box=document.createElement('div');box.className='card';box.innerHTML='<p class="sub">Segure no texto abaixo e copie:</p>';box.appendChild(ta);document.getElementById('app').appendChild(box);ta.focus();ta.select();box.scrollIntoView()}

document.addEventListener('input',e=>{
  const el=e.target;
  if(el.dataset.gbusca){st.gBusca=el.value;const pos=el.selectionStart;render();const b=document.getElementById('gBusca');b.focus();try{b.setSelectionRange(pos,pos)}catch(_){};return}
  if(el.dataset.busca){st.busca=el.value;const pos=el.selectionStart;render();const b=document.getElementById('busca');b.focus();try{b.setSelectionRange(pos,pos)}catch(_){};return}
  if(el.dataset.cat!==undefined){const it=db.cfg.catalogo[+el.dataset.cat],kk=el.dataset.k;if(kk==='estoque'||kk==='minimo'){if(el.value.trim()==='')delete it[kk];else it[kk]=numBR(el.value)}else it[kk]=kk==='valor'?numBR(el.value):el.value;save();return}
  if(el.dataset.legenda){const o=db.os.find(x=>x.id===st.osId),f=o&&(o.fotos||[]).find(x=>x.id===el.dataset.legenda);if(f){f.legenda=el.value.slice(0,120);save()}return}
  if(el.dataset.pk&&st.editPac){st.editPac[el.dataset.pk]=el.value;return}
  if(el.dataset.pi!==undefined&&st.editPac){st.editPac.itens[+el.dataset.pi][el.dataset.k]=el.value;const tot=document.getElementById('pacTotal');if(tot)tot.textContent=brl(totalPac({itens:st.editPac.itens.map(i=>({qtd:numBR(i.qtd),valor:numBR(i.valor)}))}));return}
  if(el.dataset.pbusca){st.pBusca=el.value;const pos=el.selectionStart;render();const b=document.getElementById('pBusca');b.focus();try{b.setSelectionRange(pos,pos)}catch(_){};return}
  if(el.dataset.hor!==undefined){db.cfg.horario[+el.dataset.hor]=el.value;save();return}
  if(el.dataset.cfg){const k=el.dataset.cfg;db.cfg[k]=['meses','validade','garantia','revisaoKm'].includes(k)?(Number(el.value)||0):el.value;save();aplicarMarca();const bd=document.getElementById('badge');const lb=lembretes().filter(x=>x.vencido).length;bd.hidden=!lb;bd.textContent=lb;return}
  if(!st.draft)return;
  if(el.dataset.i!==undefined){st.draft.itens[+el.dataset.i][el.dataset.k]=el.value}
  else if(el.dataset.f){const f=el.dataset.f;if(f.startsWith('novo.')){st.draft.novo=st.draft.novo||{};st.draft.novo[f.slice(5)]=el.value}else st.draft[f]=el.value;if(el.dataset.re){render();return}}
  const tot=document.getElementById('tot');if(tot){const d={...st.draft,desconto:String(st.draft.desconto).replace(',','.'),itens:st.draft.itens.map(i=>({qtd:String(i.qtd).replace(',','.'),valor:String(i.valor).replace(',','.')}))};tot.textContent=brl(totalOS(d))}
});
document.addEventListener('change',e=>{
  if(e.target.id==='agCarro'){const k=carro(e.target.value);if(k){const c=cliente(k.clienteId)||{};document.getElementById('agNome').value=c.nome||'';document.getElementById('agTel').value=c.tel||'';document.getElementById('agPlaca').value=k.placa;document.getElementById('agVeic').value=`${k.modelo} ${k.ano||''}`.trim()}return}
  if(e.target.id==='agOutro'&&e.target.value){st.agDia=e.target.value;render();return}
  if(e.target.id==='pgForma'){const b=document.getElementById('pgVencBox');if(b)b.hidden=e.target.value!=='fiado';return}
  if(e.target.id==='pacAddSel'&&e.target.value!==''&&st.editPac){const c=db.cfg.catalogo[+e.target.value];st.editPac.itens.push({tipo:c.tipo,desc:c.desc,qtd:1,valor:c.valor});render();document.getElementById('formPac')?.scrollIntoView({block:'start'});return}
  if(e.target.classList&&e.target.classList.contains('fotoInput')&&e.target.files.length){adicionarFotos([...e.target.files],e.target.dataset.momento);return}
  if(e.target.id==='restoreFile'&&e.target.files[0]){lerBackup(e.target.files[0]);return}
  if(e.target.id==='logoFile'&&e.target.files[0]){const f=e.target.files[0],rd=new FileReader();
    rd.onload=()=>{const im=new Image();im.onload=()=>{const M=256,k=Math.min(1,M/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*k);cv.height=Math.round(im.height*k);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);db.cfg.logo=cv.toDataURL('image/png');save();render();toast('Logo salvo')};im.onerror=()=>toast('Não consegui abrir essa imagem');im.src=rd.result};rd.readAsDataURL(f);return}
if(e.target.tagName==='SELECT'&&st.draft&&e.target.dataset.i!==undefined){st.draft.itens[+e.target.dataset.i].tipo=e.target.value}});

render();
primeiroAcesso();
abrirPorEndereco();
if(!TESTE&&'serviceWorker' in navigator&&location.protocol.startsWith('http')){navigator.serviceWorker.register('sw.js').catch(()=>{})}
