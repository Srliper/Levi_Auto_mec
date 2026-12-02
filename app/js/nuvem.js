// Nuvem: login, cópia, sincronização entre celulares e pedidos do site.
// Os arquivos js/ são carregados em ordem pelo index.html e compartilham as mesmas variáveis.
// ---------- Backup na nuvem (Supabase) ----------
// Envia uma cópia dos dados (sem as fotos) automaticamente, no máximo a cada 10 minutos, quando há internet.
const Nuvem=(()=>{
  const SK=chave('vaz-nuvem-sessao'),ativo=!!(NUVEM_URL&&NUVEM_CHAVE),INTERVALO=10*60*1000;
  let sessao=null,alterado=false,enviando=false,erro='';
  try{sessao=JSON.parse(localStorage.getItem(SK)||'null')}catch(e){}
  const guardar=()=>{try{sessao?localStorage.setItem(SK,JSON.stringify(sessao)):localStorage.removeItem(SK)}catch(e){}};
  const base=NUVEM_URL.replace(/\/+$/,'');
  async function chamar(caminho,{metodo='GET',corpo,token,prefer}={}){
    const hd={'apikey':NUVEM_CHAVE,'Content-Type':'application/json'};
    if(token)hd.Authorization='Bearer '+token;if(prefer)hd.Prefer=prefer;
    const resp=await fetch(base+caminho,{method:metodo,headers:hd,body:corpo?JSON.stringify(corpo):undefined});
    const txt=await resp.text();let j=null;try{j=txt?JSON.parse(txt):null}catch(e){}
    if(!resp.ok){const m=(j&&(j.error_description||j.msg||j.message||j.error))||('Erro '+resp.status);const e=new Error(m);e.status=resp.status;throw e}
    return j;
  }
  function aceitar(j){sessao={email:j.user&&j.user.email,uid:j.user&&j.user.id,token:j.access_token,refresh:j.refresh_token,expira:Date.now()+((j.expires_in||3600)-60)*1000,ultimoEnvio:sessao&&sessao.ultimoEnvio||null};guardar()}
  async function token(){
    if(!sessao)throw new Error('Entre na sua conta da nuvem');
    if(Date.now()<sessao.expira)return sessao.token;
    const j=await chamar('/auth/v1/token?grant_type=refresh_token',{metodo:'POST',corpo:{refresh_token:sessao.refresh}});aceitar(j);return sessao.token;
  }
  function traduzir(m){m=String(m||'');
    if(/invalid login|invalid credentials/i.test(m))return 'E-mail ou senha incorretos.';
    if(/already registered|already exists/i.test(m))return 'Este e-mail já tem conta. Use "Entrar".';
    if(/email not confirmed/i.test(m))return 'Confirme o e-mail: abra a mensagem que o Supabase enviou e toque no link.';
    if(/password/i.test(m)&&/6/.test(m))return 'A senha precisa ter pelo menos 6 caracteres.';
    if(/failed to fetch|network/i.test(m))return 'Sem internet no momento. Tente de novo quando a conexão voltar.';
    if(/signups? (are|is) disabled|provider_disabled|signup.*not allowed/i.test(m))return 'O cadastro por e-mail está desligado no Supabase. Peça ao desenvolvedor para ligar.';
    if(/could not find the table|schema cache|does not exist/i.test(m))return 'A nuvem ainda não foi preparada: falta rodar o arquivo supabase/schema.sql no Supabase.';
    return m}
  // Ao entrar num celular, primeiro olha se já existe cópia na nuvem: assim os dados deste aparelho
  // (vazios ou de exemplo) não passam por cima da cópia boa antes de a pessoa decidir.
  async function entrar(email,senha){erro='';const j=await chamar('/auth/v1/token?grant_type=password',{metodo:'POST',corpo:{email,password:senha}});aceitar(j);
    const remoto=await Sync.estadoRemoto();
    if(remoto==='tem'){
      if(db.cfg.demo||(!db.os.length&&!db.clientes.length)){await Sync.adotarRemoto();return {tipo:'adotado'}}
      sessao.bloqueado=true;sessao.decisao='sync';guardar();return {tipo:'sync'}}
    if(remoto==='vazio'){Sync.iniciarComLocal();alterado=true;await enviar(true);return null}
    // Banco de sincronização ainda não criado: usa só as cópias (como antes)
    const ult=await buscarUltimo();
    if(ult){sessao.bloqueado=true;sessao.decisao='backup';guardar();return {tipo:'backup',ult}}
    alterado=true;await enviar(true);return null}
  function liberar(){if(sessao){sessao.bloqueado=false;sessao.decisao=null;guardar();alterado=true}}
  function bloquearParaDecidir(){if(sessao){sessao.bloqueado=true;sessao.decisao='sync';guardar()}}
  async function api(caminho,opc={}){return chamar(caminho,{...opc,token:await token()})}
  async function bruto(caminho,{metodo='GET',corpo,tipo}={}){const t=await token();const hd={'apikey':NUVEM_CHAVE,'Authorization':'Bearer '+t};if(tipo){hd['Content-Type']=tipo;hd['x-upsert']='true'}return fetch(base+caminho,{method:metodo,headers:hd,body:corpo})}
  async function criarConta(email,senha){erro='';const j=await chamar('/auth/v1/signup',{metodo:'POST',corpo:{email,password:senha}});
    if(j&&j.access_token){aceitar(j);Sync.iniciarComLocal();alterado=true;await enviar(true);return 'ok'}return 'confirmar'}
  function sair(){sessao=null;guardar();Sync.desligar()}
  async function enviar(forcar){
    if(!ativo||!sessao||sessao.bloqueado||enviando||!navigator.onLine)return;
    if(!forcar&&(!alterado||(sessao.ultimoEnvio&&Date.now()-new Date(sessao.ultimoEnvio).getTime()<INTERVALO)))return;
    enviando=true;
    try{const t=await token();await chamar('/rest/v1/backups',{metodo:'POST',token:t,prefer:'return=minimal',corpo:{dados:db}});
      alterado=false;sessao.ultimoEnvio=new Date().toISOString();erro='';guardar();
      // Informa ao painel do desenvolvedor (/admin) como está esta oficina. Se falhar, o backup já foi feito.
      chamar('/rest/v1/oficinas?on_conflict=id',{metodo:'POST',token:t,prefer:'resolution=merge-duplicates,return=minimal',corpo:{id:sessao.uid,email:sessao.email,nome:db.cfg.nome,telefone:db.cfg.tel,endereco:db.cfg.end,app_versao:APP_VERSAO,servicos:db.os.length,clientes:db.clientes.length,ultimo_backup:sessao.ultimoEnvio,atualizado_em:sessao.ultimoEnvio}}).catch(()=>{});
      if(st.view==='config')render()}
    catch(e){erro=traduzir(e.message);if(e.status===401){sessao.expira=0;guardar()}}
    finally{enviando=false}
  }
  async function buscarUltimo(){const t=await token();const j=await chamar('/rest/v1/backups?select=criado_em,dados&order=criado_em.desc&limit=1',{token:t});return j&&j[0]||null}
  if(ativo){setInterval(()=>enviar(false),60*1000);addEventListener('online',()=>enviar(false));document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')enviar(false)})}
  return{ativo,conectado:()=>!!sessao,email:()=>sessao&&sessao.email,ultimoEnvio:()=>sessao&&sessao.ultimoEnvio,erro:()=>erro,enviando:()=>enviando,
    marcarAlterado:()=>{alterado=true},bloqueado:()=>!!(sessao&&sessao.bloqueado),decisao:()=>sessao&&sessao.decisao,uid:()=>sessao&&sessao.uid,api,bruto,bloquearParaDecidir,liberar,entrar,criarConta,sair,enviar,buscarUltimo,traduzir};
})();
// ---------- Sincronização entre celulares ----------
// Cada cliente, carro, serviço, colaborador e as configurações viram um registro na nuvem.
// O app detecta o que mudou (comparando com a última versão sincronizada), envia, e depois
// recebe o que os outros celulares mudaram. Vale a alteração mais recente de cada registro.
const Sync=(()=>{
  const SK=chave('vaz-sync'),LOCAL_CFG=['demo','ultimoBackup','v3'];
  const vazio=()=>({ligado:false,cursor:null,snap:{},pend:{},fotosUp:{}});
  let est=vazio();try{est={...est,...JSON.parse(localStorage.getItem(SK)||'{}')}}catch(e){}
  const guardar=()=>{try{localStorage.setItem(SK,JSON.stringify(est))}catch(e){}};
  let rodando=false,ultimo=null,erro='',erroFotos='',timer=null,disponivel=true,semAgenda=false;
  const ordenar=v=>Array.isArray(v)?v.map(ordenar):(v&&typeof v==='object')?Object.keys(v).sort().reduce((o,k)=>(o[k]=ordenar(v[k]),o),{}):v;
  const hashTxt=t=>{let x=5381;for(let i=0;i<t.length;i++)x=((x<<5)+x+t.charCodeAt(i))|0;return (x>>>0).toString(36)+'.'+t.length};
  const hashObj=o=>hashTxt(JSON.stringify(ordenar(o)));
  const cfgSync=()=>{const c={...db.cfg};LOCAL_CFG.forEach(k=>delete c[k]);return c};
  function locais(){const m={'cfg:cfg':cfgSync()};
    for(const c of db.clientes)m['cliente:'+c.id]=c;for(const k of db.carros)m['carro:'+k.id]=k;
    for(const o of db.os)m['os:'+o.id]=o;for(const p of (db.equipe||[]))m['membro:'+p.id]=p;
    if(!semAgenda)for(const a of (db.agenda||[]))m['agenda:'+a.id]=a;return m}
  const ativo=()=>Nuvem.ativo&&Nuvem.conectado()&&!Nuvem.bloqueado()&&est.ligado&&!db.cfg.demo;
  function detectar(){
    if(!ativo())return;const agora=new Date().toISOString(),m=locais();let mudou=false;
    for(const [k,v] of Object.entries(m)){const hh=hashObj(v),p=est.pend[k];
      if(est.snap[k]!==hh&&!(p&&!p.del&&p.h===hh)){est.pend[k]={t:agora,h:hh};mudou=true}
      else if(est.snap[k]===hh&&p){delete est.pend[k];mudou=true}}
    for(const k of Object.keys(est.pend))if(!(k in m)&&!est.pend[k].del){if(k in est.snap)est.pend[k]={t:agora,del:true};else delete est.pend[k];mudou=true}
    for(const k of Object.keys(est.snap))if(!(k in m)&&!(est.pend[k]&&est.pend[k].del)){est.pend[k]={t:agora,del:true};mudou=true}
    if(mudou){guardar();agendar(2500)}
  }
  async function enviarPendentes(){
    const ks=Object.keys(est.pend);if(!ks.length)return 0;
    const m=locais(),uid=Nuvem.uid();
    const linhas=ks.map(k=>{const i=k.indexOf(':'),tipo=k.slice(0,i),id=k.slice(i+1),p=est.pend[k],del=p.del||!(k in m);
      return {oficina_id:uid,tipo,id,dados:del?null:m[k],apagado:!!del,alterado_em:p.t}});
    for(let i=0;i<linhas.length;i+=100)await Nuvem.api('/rest/v1/registros?on_conflict=oficina_id,tipo,id',{metodo:'POST',prefer:'resolution=merge-duplicates,return=minimal',corpo:linhas.slice(i,i+100)});
    for(const k of ks){const p=est.pend[k];if(p.del||!(k in m))delete est.snap[k];else est.snap[k]=hashObj(m[k]);delete est.pend[k]}
    guardar();detectar();return linhas.length;
  }
  function aplicar(r){
    if(r.tipo==='cfg'){if(r.apagado||!r.dados)return false;const loc={};LOCAL_CFG.forEach(k=>{if(k in db.cfg)loc[k]=db.cfg[k]});
      const novo={...JSON.parse(JSON.stringify(OFICINA_INICIAL)),...r.dados,...loc,seq:Math.max(db.cfg.seq||0,r.dados.seq||0)};
      if(hashObj(novo)===hashObj(db.cfg))return false;db.cfg=novo;return true}
    const arr={cliente:'clientes',carro:'carros',os:'os',membro:'equipe',agenda:'agenda'}[r.tipo];if(!arr)return false;
    db[arr]=db[arr]||[];const i=db[arr].findIndex(x=>x.id===r.id);
    if(r.apagado){if(i<0)return false;if(r.tipo==='os')apagarFotosLocais(db[arr][i]);db[arr].splice(i,1);return true}
    if(i>=0){if(hashObj(db[arr][i])===hashObj(r.dados))return false;db[arr][i]=r.dados}else db[arr].push(r.dados);return true
  }
  function apagarFotosLocais(o){for(const f of (o.fotos||[])){FotoDB.del(f.id).catch(()=>{});delete est.fotosUp[f.id]}}
  async function receber(){
    let mudou=false,lote,maior=est.cursor?new Date(est.cursor):null;
    let desde=est.cursor?new Date(new Date(est.cursor).getTime()-5000).toISOString():'1970-01-01T00:00:00Z';
    do{
      lote=await Nuvem.api(`/rest/v1/registros?select=tipo,id,dados,apagado,alterado_em,sincronizado_em&sincronizado_em=gt.${encodeURIComponent(desde)}&order=sincronizado_em.asc&limit=500`)||[];
      for(const r of lote){const k=r.tipo+':'+r.id,q=new Date(r.sincronizado_em);desde=r.sincronizado_em;if(!maior||q>maior)maior=q;
        if(est.pend[k])continue; // mudança deste celular ainda não enviada: vai no próximo envio
        if(aplicar(r))mudou=true;
        if(r.apagado)delete est.snap[k];else est.snap[k]=r.tipo==='cfg'?hashObj(cfgSync()):hashObj(r.dados)}
    }while(lote.length===500);
    if(maior)est.cursor=maior.toISOString();
    if(mudou){db.cfg.seq=Math.max(db.cfg.seq||0,...db.os.map(o=>o.num||0));try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){}}
    guardar();return mudou;
  }
  async function fotos(){
    const uid=Nuvem.uid();let baixou=false;erroFotos='';
    const todas=db.os.flatMap(o=>(o.fotos||[]).map(f=>f.id));
    try{
      let n=0;for(const id of todas){if(est.fotosUp[id])continue;if(n>=6)break;
        const b=await FotoDB.get(id).catch(()=>null);
        if(b){const r=await Nuvem.bruto(`/storage/v1/object/fotos/${uid}/${id}.jpg`,{metodo:'POST',corpo:b,tipo:'image/jpeg'});
          if(r.ok||r.status===409){est.fotosUp[id]=1;n++}else throw new Error('Fotos: '+r.status+' '+(await r.text()).slice(0,160))}
        else{const r=await Nuvem.bruto(`/storage/v1/object/authenticated/fotos/${uid}/${id}.jpg`);
          if(r.ok){await FotoDB.put(id,await r.blob());est.fotosUp[id]=1;baixou=true;n++}}}
    }catch(e){erroFotos=/bucket not found/i.test(e.message)?'As fotos ainda não sincronizam: falta rodar o arquivo supabase/fotos.sql.':Nuvem.traduzir(e.message)}
    guardar();if(baixou&&st.view==='osDoc')hidratarFotos();
  }
  function apagarFoto(id){if(!ativo())return;delete est.fotosUp[id];guardar();Nuvem.bruto(`/storage/v1/object/fotos/${Nuvem.uid()}/${id}.jpg`,{metodo:'DELETE'}).catch(()=>{})}
  const editando=()=>{const a=document.activeElement;return st.view==='osEdit'||(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))};
  async function sincronizar(){
    if(!ativo()||rodando||!navigator.onLine)return;rodando=true;
    try{detectar();try{await enviarPendentes()}catch(e){if(!/registros_tipo_check/.test(e.message))throw e;semAgenda=true;Object.keys(est.pend).filter(k=>k.startsWith('agenda:')).forEach(k=>delete est.pend[k]);await enviarPendentes()}const mudou=await receber();ultimo=new Date().toISOString();erro='';disponivel=true;
      if(mudou&&!editando())render();await fotos()}
    catch(e){erro=Nuvem.traduzir(e.message);if(/could not find the table|schema cache/i.test(e.message))disponivel=false}
    finally{rodando=false;if(st.view==='config'&&!editando())render()}
  }
  function agendar(ms){clearTimeout(timer);timer=setTimeout(sincronizar,ms)}
  async function estadoRemoto(){try{const r=await Nuvem.api('/rest/v1/registros?select=id&limit=1');return r&&r.length?'tem':'vazio'}catch(e){return 'indisponivel'}}
  function iniciarComLocal(){est=vazio();est.ligado=true;guardar();detectar();agendar(300)}
  async function adotarRemoto(){
    est=vazio();est.ligado=true;guardar();
    await limparTodasAsFotos();
    db={cfg:{...JSON.parse(JSON.stringify(OFICINA_INICIAL)),demo:false,seq:0},clientes:[],carros:[],os:[],equipe:[]};
    await receber();try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){}
    ultimo=new Date().toISOString();fotos();
  }
  function desligar(){est=vazio();guardar()}
  if(Nuvem.ativo){setInterval(()=>{if(document.visibilityState==='visible')sincronizar()},20000);
    addEventListener('online',()=>sincronizar());document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')sincronizar()});
    setTimeout(sincronizar,1500)}
  return{detectar,sincronizar,estadoRemoto,iniciarComLocal,adotarRemoto,desligar,apagarFoto,
    ligado:()=>est.ligado,ativo,ultimo:()=>ultimo,erro:()=>erro,erroFotos:()=>erroFotos,disponivel:()=>disponivel,rodando:()=>rodando,
    pendentes:()=>Object.keys(est.pend).length,
    // Horas desde a alteração mais antiga que ainda não chegou na nuvem (0 se está tudo enviado).
    atraso:()=>{if(!ativo())return 0;const ts=Object.values(est.pend).map(p=>Date.parse(p.t)).filter(Boolean);return ts.length?(Date.now()-Math.min(...ts))/36e5:0}};
})();
// ---------- Pedidos dos clientes (página pública /pedido) ----------
const Pedidos=(()=>{
  let lista=[],erro='',carregado=false,buscando=false;
  const pronto=()=>Nuvem.ativo&&Nuvem.conectado()&&!Nuvem.bloqueado();
  async function buscar(){
    if(!pronto()||buscando)return false;buscando=true;
    try{const antes=lista.map(p=>p.id+p.status).join();
      lista=await Nuvem.api('/rest/v1/pedidos?select=*&status=in.(novo,visto)&order=criado_em.desc&limit=100')||[];erro='';carregado=true;
      return antes!==lista.map(p=>p.id+p.status).join()}
    catch(e){erro=Nuvem.traduzir(e.message);return false}finally{buscando=false}
  }
  async function mudar(id,status){await Nuvem.api('/rest/v1/pedidos?id=eq.'+id,{metodo:'PATCH',prefer:'return=minimal',corpo:{status}});
    if(status==='visto'){const p=lista.find(x=>x.id===id);if(p)p.status='visto'}else lista=lista.filter(p=>p.id!==id)}
  const link=()=>Nuvem.uid()?new URL('pedido/?o='+Nuvem.uid(),location.href.split('#')[0].split('?')[0]).href:'';
  if(Nuvem.ativo){const tique=()=>{if(document.visibilityState!=='visible')return;enviarErros();Promise.all([buscar(),Aprov.verificar()]).then(([m1,m2])=>{const m=m1||m2;if(m&&(st.view==='os'||st.view==='pedidos'||st.view==='osDoc')&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement&&document.activeElement.tagName))render()})};
    setInterval(tique,30000);setTimeout(tique,2500);document.addEventListener('visibilitychange',tique)}
  return{buscar,mudar,link,lista:()=>lista,novos:()=>lista.filter(p=>p.status==='novo').length,erro:()=>erro,carregado:()=>carregado,pronto};
})();
function vPedidos(){
  setTitulo('Pedidos de clientes');
  const ls=Pedidos.lista();
  if(!Pedidos.pronto())return `<div class="empty">Ligue a nuvem em Ajustes para receber pedidos pelo site.</div>`;
  return `<p class="sub">Pedidos enviados pelos clientes na página da oficina. Toque em <b>Criar orçamento</b> para já começar com os dados do cliente.</p>
  ${Pedidos.erro()?`<div class="confirm">${h(Pedidos.erro())}</div>`:''}
  ${ls.length?ls.map(p=>{const q=new Date(p.criado_em);return `<div class="card" style="display:flex;flex-direction:column;gap:8px">
    <div class="row between"><strong>${h(p.nome)}</strong>${p.status==='novo'?'<span class="pill st-andamento">Novo</span>':'<span class="pill st-orcamento">Visto</span>'}</div>
    <div class="small muted">${q.toLocaleDateString('pt-BR')} às ${q.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})} · ${h(p.telefone)}${p.preferencia?` · Pode levar: ${h(p.preferencia)}`:''}</div>
    ${p.placa||p.veiculo?`<div class="row">${p.placa?placaHTML(p.placa):''}<span>${h(p.veiculo||'')}</span></div>`:''}
    <p style="margin:0">${h(p.problema)}</p>
    <div class="btns"><button class="btn primary" data-act="pedidoOrcar" data-id="${p.id}">Criar orçamento</button><a class="btn zap" href="${zapLink(p.telefone,`Olá, ${p.nome.split(' ')[0]}! Aqui é da ${db.cfg.nome}. Recebemos seu pedido${p.veiculo?' sobre o '+p.veiculo:''}.`)}" target="_blank" rel="noopener">WhatsApp</a></div>
    <div id="rec${p.id}"><button class="btn ghost full" data-act="pedidoPedirRecusa" data-id="${p.id}">Recusar pedido</button></div></div>`}).join('')
  :`<div class="empty">Nenhum pedido aberto.<br>Divulgue o link de pedidos (em Ajustes) no WhatsApp e no Instagram da oficina.</div>`}`;
}
function secaoLinkPedidos(){
  if(!Nuvem.ativo)return '';
  if(!Pedidos.pronto())return `<h2>Pedidos pelo site</h2><div class="card"><p class="sub">Ligue a nuvem (abaixo) para ganhar um link onde os clientes pedem orçamento direto para a oficina.</p></div>`;
  const l=Pedidos.link();
  return `<h2>Pedidos pelo site</h2><div class="card" style="display:flex;flex-direction:column;gap:10px">
    <p class="sub">Mande este link para os clientes, coloque no status do WhatsApp e na bio do Instagram. O pedido chega no app em até 30 segundos.</p>
    <input id="linkPedido" readonly value="${h(l)}" aria-label="Link de pedidos">
    <div class="btns"><button class="btn" data-act="copiarLink">Copiar link</button><a class="btn" href="${h(l)}" target="_blank" rel="noopener">Abrir página</a></div>
    <a class="btn zap full" href="https://wa.me/?text=${encodeURIComponent('Peça seu orçamento na '+db.cfg.nome+' por aqui: '+l)}" target="_blank" rel="noopener">Compartilhar no WhatsApp</a></div>`;
}

