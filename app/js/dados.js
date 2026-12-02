// Fotos, cópia de segurança, equipe e área do dono.
// Os arquivos js/ são carregados em ordem pelo index.html e compartilham as mesmas variáveis.
// ---------- Fotos do carro (guardadas no IndexedDB, que aguenta muito mais que o localStorage) ----------
const MOMENTOS={entrada:'Entrada',servico:'Durante o serviço',saida:'Saída'};
const FotoDB=(()=>{let ab=null;
  const abrir=()=>ab||(ab=new Promise((res,rej)=>{const q=indexedDB.open(chave('vaz-oficina-fotos'),1);q.onupgradeneeded=()=>q.result.createObjectStore('fotos');q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)}));
  const tx=async(modo,fn)=>{const d=await abrir();return new Promise((res,rej)=>{const t=d.transaction('fotos',modo);const q=fn(t.objectStore('fotos'));t.oncomplete=()=>res(q?q.result:undefined);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)})};
  return{put:(id,blob)=>tx('readwrite',s=>s.put(blob,id)),get:id=>tx('readonly',s=>s.get(id)),del:id=>tx('readwrite',s=>s.delete(id)),limpar:()=>tx('readwrite',s=>s.clear())};
})();
const fotoURL=new Map();
async function urlDaFoto(id){if(fotoURL.has(id))return fotoURL.get(id);const b=await FotoDB.get(id).catch(()=>null);if(!b)return '';const u=URL.createObjectURL(b);fotoURL.set(id,u);return u}
function hidratarFotos(){document.querySelectorAll('img[data-foto]').forEach(async img=>{const u=await urlDaFoto(img.dataset.foto);if(u)img.src=u;else img.alt='Foto não encontrada neste celular'})}
async function comprimirFoto(file){
  const M=1600;let fonte;
  try{fonte=await createImageBitmap(file,{imageOrientation:'from-image'})}catch(e){fonte=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=URL.createObjectURL(file)})}
  const w=fonte.width||fonte.naturalWidth,hh=fonte.height||fonte.naturalHeight,k=Math.min(1,M/Math.max(w,hh));
  const cv=document.createElement('canvas');cv.width=Math.round(w*k);cv.height=Math.round(hh*k);cv.getContext('2d').drawImage(fonte,0,0,cv.width,cv.height);
  return new Promise(res=>cv.toBlob(res,'image/jpeg',0.72));
}
let pediuPersistencia=false;
async function adicionarFotos(files,momento){
  const o=db.os.find(x=>x.id===st.osId);if(!o||!files.length)return;
  if(!pediuPersistencia&&navigator.storage&&navigator.storage.persist){pediuPersistencia=true;navigator.storage.persist().catch(()=>{})}
  toast(files.length>1?`Salvando ${files.length} fotos…`:'Salvando foto…');
  o.fotos=o.fotos||[];let n=0;
  for(const f of files){try{const blob=await comprimirFoto(f);const id='f'+uid()+uid();await FotoDB.put(id,blob);o.fotos.push({id,momento,criadoEm:new Date().toISOString()});n++}catch(e){}}
  if(n)registrar(o,`${n} foto(s) de ${MOMENTOS[momento].toLowerCase()}`);
  save();render();toast(n?(n>1?`${n} fotos salvas`:'Foto salva'):'Não consegui salvar a foto');
}
async function apagarFotosDaOS(o){for(const f of (o.fotos||[])){FotoDB.del(f.id).catch(()=>{});try{Sync.apagarFoto(f.id)}catch(e){}const u=fotoURL.get(f.id);if(u){URL.revokeObjectURL(u);fotoURL.delete(f.id)}}}
async function limparTodasAsFotos(){await FotoDB.limpar().catch(()=>{});fotoURL.forEach(u=>URL.revokeObjectURL(u));fotoURL.clear()}
async function enviarFotos(o){
  const k=carro(o.carroId),c=cliente(k.clienteId);
  const files=[];for(const f of (o.fotos||[])){const b=await FotoDB.get(f.id).catch(()=>null);if(b)files.push(new File([b],`${k.placa}-${f.momento}-${files.length+1}.jpg`,{type:'image/jpeg'}))}
  if(!files.length)return toast('Nenhuma foto para enviar');
  try{if(navigator.canShare&&navigator.canShare({files})){await navigator.share({files,text:`Fotos do seu ${k.modelo} (placa ${k.placa}) - ${db.cfg.nome}`});return}}catch(e){if(e&&e.name==='AbortError')return}
  for(const f of files){const u=URL.createObjectURL(f),a=document.createElement('a');a.href=u;a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}
  toast('Fotos salvas no aparelho: envie pelo WhatsApp de '+c.nome.split(' ')[0]);
}
const blobParaDataURL=b=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(b)});
const dataURLParaBlob=async u=>(await fetch(u)).blob();
function secaoFotos(o){
  const fotos=o.fotos||[];
  const grupo=m=>{const fs=fotos.filter(f=>f.momento===m);return `<div class="fotogrupo"><div class="row between"><strong>${MOMENTOS[m]}</strong><span class="small muted">${fs.length?fs.length+' foto(s)':'nenhuma'}</span></div>
    ${fs.length?`<div class="fotogrid">${fs.map(f=>`<button data-act="verFoto" data-id="${f.id}" aria-label="Ver foto de ${MOMENTOS[m].toLowerCase()}${f.legenda?': '+h(f.legenda):''}" title="${h(f.legenda||'')}"><img data-foto="${f.id}" alt="Foto de ${MOMENTOS[m].toLowerCase()}"></button>`).join('')}</div>`:''}
    <div class="fotobtns"><label class="btn">Tirar foto<input type="file" class="fotoInput" data-momento="${m}" accept="image/*" capture="environment" hidden></label><label class="btn">Da galeria<input type="file" class="fotoInput" data-momento="${m}" accept="image/*" multiple hidden></label></div></div>`};
  return `<h2>Fotos do carro</h2><div class="card fotos">${grupo('entrada')}${grupo('servico')}${grupo('saida')}
    ${fotos.some(f=>f.momento==='entrada')&&fotos.some(f=>f.momento==='saida')?'<button class="btn full" data-act="comparar">Comparar antes e depois</button>':''}
    ${fotos.length?`<button class="btn full" data-act="enviarFotos">Enviar ${fotos.length} foto(s) ao cliente</button>`:'<p class="sub small">Fotografe o carro na entrada: lataria, painel e avarias que já existiam. Protege a oficina e passa confiança ao cliente.</p>'}</div>`;
}
function visorFoto(o){
  const f=(o.fotos||[]).find(x=>x.id===st.fotoAberta);if(!f)return '';
  const quando=new Date(f.criadoEm);
  return `<div class="visor" role="dialog" aria-label="Foto de ${MOMENTOS[f.momento].toLowerCase()}"><div class="row between"><strong>${MOMENTOS[f.momento]}</strong><span class="small">${quando.toLocaleDateString('pt-BR')} ${quando.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}</span></div>
    <img data-foto="${f.id}" alt="Foto de ${MOMENTOS[f.momento].toLowerCase()}">
    <input data-legenda="${f.id}" value="${h(f.legenda||'')}" placeholder="Legenda (ex.: risco na porta traseira)" aria-label="Legenda da foto" style="background:#222;color:#fff;border-color:#444">
    <div id="apagarFoto" class="btns"><button class="btn" data-act="fecharFoto">Fechar</button>${pode('apagar')?'<button class="btn danger" data-act="pedirApagarFoto">Apagar foto</button>':''}</div></div>`;
}

// ---------- Cópia de segurança ----------
const diasDesde=iso=>iso?Math.floor((Date.now()-new Date(iso).getTime())/864e5):null;
function precisaBackup(){if(db.cfg.demo||!db.os.length)return false;if(Nuvem.conectado()&&diasDesde(Nuvem.ultimoEnvio())!==null&&diasDesde(Nuvem.ultimoEnvio())<7)return false;const d=diasDesde(db.cfg.ultimoBackup);return d===null||d>=7}

// ---------- Equipe: colaboradores, cargos e permissões ----------
const CARGOS={dono:'Dono',gerente:'Gerente',atendente:'Atendente',mecanico:'Mecânico',auxiliar:'Auxiliar'};
// O que cada cargo pode fazer (o dono pode tudo, com o PIN do dono)
const PERMS={
  gerente:  {orcamento:true, desconto:true, apagar:false,ajustes:false},
  atendente:{orcamento:true, desconto:false,apagar:false,ajustes:false},
  mecanico: {orcamento:false,desconto:false,apagar:false,ajustes:false},
  auxiliar: {orcamento:false,desconto:false,apagar:false,ajustes:false}
};
const PERM_NOMES={orcamento:'Criar e editar orçamentos',desconto:'Dar desconto',apagar:'Apagar serviços e fotos',ajustes:'Ajustes, preços e equipe'};
async function hashPin(txt,salt){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(salt+':'+txt));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
const novoSal=()=>[...crypto.getRandomValues(new Uint8Array(12))].map(x=>x.toString(16).padStart(2,'0')).join('');
const UK=chave('vaz-usuario-atual');
let atualId=null;try{atualId=sessionStorage.getItem(UK)||localStorage.getItem(UK)}catch(e){}
const equipe=()=>(db.equipe||[]).filter(p=>p.ativo!==false);
const temEquipe=()=>equipe().length>0;
const membroDono=()=>equipe().find(p=>p.cargo==='dono');
const atual=()=>temEquipe()?(equipe().find(p=>p.id===atualId)||null):null;
const ehEquipeDeOficina=p=>p&&(p.cargo==='mecanico'||p.cargo==='auxiliar');
function pode(acao){
  const prot=['desconto','apagar','ajustes'].includes(acao);
  if(!temEquipe())return prot?Dono.liberado():true;
  const u=atual();if(!u)return false;
  if(u.cargo==='dono')return prot?Dono.liberado():true;
  if(acao==='status'||acao==='fotos')return true;
  return !!(PERMS[u.cargo]||{})[acao];
}
function definirAtual(id,lembrar){atualId=id;try{sessionStorage.setItem(UK,id);if(lembrar)localStorage.setItem(UK,id);else localStorage.removeItem(UK)}catch(e){}}
function sairUsuario(){atualId=null;try{sessionStorage.removeItem(UK);localStorage.removeItem(UK)}catch(e){}}
function registrar(o,acao,quem){o.historico=o.historico||[];const u=atual();o.historico.push({quando:new Date().toISOString(),quem:quem!==undefined?quem:(u?u.nome:''),acao});if(o.historico.length>60)o.historico.splice(0,o.historico.length-60)}
const iniciais=n=>String(n||'?').trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase();
const nomeMembro=id=>{const p=(db.equipe||[]).find(x=>x.id===id);return p?p.nome:''};

function vQuem(){
  setTitulo('Quem está usando?');
  const sel=st.quemSel&&equipe().find(p=>p.id===st.quemSel);
  if(sel){const precisa=sel.cargo==='dono'||(sel.pin&&sel.pin.hash);
    return `<div class="card" style="display:flex;flex-direction:column;gap:12px">
      <div class="pessoa"><span class="ini">${h(iniciais(sel.nome))}</span><div><strong>${h(sel.nome)}</strong><div><span class="cargo ${sel.cargo}">${h(CARGOS[sel.cargo])}</span></div></div></div>
      ${precisa?`<label>${sel.cargo==='dono'?'PIN do dono':'Seu PIN'}<input id="quemPin" type="password" inputmode="numeric" maxlength="8" autocomplete="off"></label>`:''}
      <label style="flex-direction:row;align-items:center;gap:8px;text-transform:none;letter-spacing:0;font-size:.95rem;color:var(--ink)"><input type="checkbox" id="quemLembrar" style="width:22px;height:22px"> Lembrar neste celular</label>
      <div id="quemMsg"></div>
      <div class="btns"><button class="btn" data-act="quemVoltar">Voltar</button><button class="btn primary" data-act="quemEntrar">Entrar</button></div></div>`}
  return `<p class="sub">Toque no seu nome. Assim o app mostra o que cada um pode fazer e registra quem fez cada coisa.</p>
  <div class="pessoas">${equipe().sort((a,b)=>(a.cargo==='dono'?-1:0)-(b.cargo==='dono'?-1:0)||a.nome.localeCompare(b.nome)).map(p=>`<button class="card pessoa" data-act="quemSel" data-id="${p.id}"><span class="ini">${h(iniciais(p.nome))}</span><div class="grow"><strong>${h(p.nome)}</strong><div><span class="cargo ${p.cargo}">${h(CARGOS[p.cargo])}</span></div></div></button>`).join('')}</div>`;
}
function secaoEquipe(){
  if(!Dono.temPin())return `<h2>Equipe</h2><div class="card"><p class="sub">Para cadastrar a equipe, crie primeiro o <b>PIN do dono</b> (logo acima). Ele garante que só o dono mexe nos cargos e permissões.</p></div>`;
  const m=st.editMembro;
  const form=m?`<div class="card" style="display:flex;flex-direction:column;gap:10px" id="formMembro">
    <strong>${m.id?'Editar colaborador':'Novo colaborador'}</strong>
    <div class="fields"><label class="span">Nome<input id="mNome" value="${h(m.nome||'')}" placeholder="Ex.: João"></label>
    <label>Cargo<select id="mCargo">${Object.entries(CARGOS).filter(([k])=>k!=='dono'||m.cargo==='dono').map(([k,v])=>`<option value="${k}" ${m.cargo===k?'selected':''}>${v}</option>`).join('')}</select></label>
    <label>Comissão sobre mão de obra (%)<input id="mCom" inputmode="decimal" value="${h(m.comissao??'')}" placeholder="0"></label>
    <label>WhatsApp<input id="mTel" inputmode="tel" value="${h(m.tel||'')}" placeholder="(15) 99999-9999"></label>
    ${m.cargo==='dono'?'<p class="sub small span">O dono entra com o PIN do dono.</p>':`<label class="span">PIN pessoal (opcional, 4 a 8 números)<input id="mPin" type="password" inputmode="numeric" maxlength="8" autocomplete="new-password" placeholder="${m.id&&m.pin?'deixe vazio para manter o atual':'sem PIN, entra só tocando no nome'}"></label>
    ${m.id&&m.pin?'<label class="span" style="flex-direction:row;align-items:center;gap:8px;text-transform:none;letter-spacing:0;font-size:.95rem;color:var(--ink)"><input type="checkbox" id="mSemPin" style="width:22px;height:22px"> Remover o PIN deste colaborador</label>':''}`}</div>
    <div id="mMsg"></div>
    <div class="btns"><button class="btn" data-act="membroCancelar">Cancelar</button><button class="btn primary" data-act="membroSalvar">Salvar</button></div></div>`:'';
  const todos=(db.equipe||[]).slice().sort((a,b)=>(b.ativo!==false)-(a.ativo!==false)||(a.cargo==='dono'?-1:1));
  return `<h2 id="equipe">Equipe</h2>
  ${form}
  <div class="pessoas">${todos.length?todos.map(p=>`<div class="card pessoa" style="cursor:default;${p.ativo===false?'opacity:.55':''}"><span class="ini">${h(iniciais(p.nome))}</span>
    <div class="grow"><strong>${h(p.nome)}</strong><div class="small muted"><span class="cargo ${p.cargo}">${h(CARGOS[p.cargo])}</span> ${p.tel?'· '+h(p.tel):''} · ${p.cargo==='dono'?'PIN do dono':(p.pin?'com PIN':'sem PIN')}${p.ativo===false?' · desativado':''}</div></div>
    <div style="display:flex;flex-direction:column;gap:6px"><button class="btn" style="min-height:38px" data-act="membroEditar" data-id="${p.id}">Editar</button>
    ${p.cargo==='dono'?'':`<button class="btn ghost" style="min-height:38px" data-act="membroAtivo" data-id="${p.id}">${p.ativo===false?'Reativar':'Desativar'}</button>`}</div></div>`).join(''):'<div class="card"><p class="sub">Ninguém cadastrado. Com a equipe cadastrada, cada pessoa escolhe o próprio nome ao abrir o app e só vê o que o cargo permite.</p></div>'}</div>
  ${m?'':'<button class="btn full" data-act="membroNovo">+ Adicionar colaborador</button>'}
  <details class="card"><summary style="cursor:pointer;font-weight:600">O que cada cargo pode fazer</summary>
    <div style="overflow-x:auto;margin-top:10px"><table class="perms"><thead><tr><th></th>${Object.keys(PERMS).map(k=>`<th>${CARGOS[k]}</th>`).join('')}</tr></thead>
    <tbody>${Object.entries(PERM_NOMES).map(([a,n])=>`<tr><td>${n}</td>${Object.keys(PERMS).map(k=>`<td>${PERMS[k][a]?'✓':'—'}</td>`).join('')}</tr>`).join('')}
    <tr><td>Mudar status, fotos, ver serviços</td>${Object.keys(PERMS).map(()=>'<td>✓</td>').join('')}</tr></tbody></table></div>
    <p class="sub small">O dono pode tudo. Mecânicos podem ser marcados como responsáveis em cada serviço.</p></details>`;
}
function secaoHistorico(o){
  const hs=(o.historico||[]).slice().reverse();if(!hs.length)return '';
  return `<h2>Histórico</h2><div class="card"><ul class="hist">${hs.slice(0,15).map(x=>{const d=new Date(x.quando);return `<li><time>${d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})} ${d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}</time><span>${x.quem?`<b>${h(x.quem)}</b> · `:''}${h(x.acao)}</span></li>`}).join('')}</ul></div>`;
}

// ---------- Área do dono (PIN) ----------
// Protege preços, descontos, apagar e as configurações. O PIN fica guardado só como "hash" (não dá para ler de volta).
// É uma trava para a equipe no dia a dia; quem tiver o celular desbloqueado e conhecimento técnico ainda acessa os dados.
const Dono=(()=>{
  let liberadoAte=0,erros=0,esperaAte=0;
  const enc=t=>new TextEncoder().encode(t);
  async function hash(txt,salt){const b=await crypto.subtle.digest('SHA-256',enc(salt+':'+txt));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
  const sal=()=>[...crypto.getRandomValues(new Uint8Array(12))].map(x=>x.toString(16).padStart(2,'0')).join('');
  const temPin=()=>!!(db.cfg.pin&&db.cfg.pin.hash);
  const liberado=()=>!temPin()||Date.now()<liberadoAte;
  async function definir(pin){const salt=sal();const rec=Array.from(crypto.getRandomValues(new Uint8Array(4))).map(x=>x.toString(36).toUpperCase().padStart(2,'0')).join('').slice(0,8);
    db.cfg.pin={salt,hash:await hash(pin,salt),rec:await hash(rec,salt)};liberadoAte=Date.now()+15*60*1000;save();return rec}
  function remover(){delete db.cfg.pin;save()}
  async function entrar(pin){
    if(Date.now()<esperaAte)return {ok:false,msg:`Muitas tentativas. Espere ${Math.ceil((esperaAte-Date.now())/1000)} segundos.`};
    const p=db.cfg.pin;const ok=(await hash(pin,p.salt))===p.hash;
    if(ok){erros=0;liberadoAte=Date.now()+15*60*1000;return {ok:true}}
    erros++;if(erros>=5){esperaAte=Date.now()+30000;erros=0}
    return {ok:false,msg:'PIN incorreto.'};
  }
  async function recuperar(cod){const p=db.cfg.pin;if((await hash(String(cod).trim().toUpperCase(),p.salt))===p.rec){remover();liberadoAte=0;return true}return false}
  function bloquear(){liberadoAte=0}
  function renovar(){if(temPin()&&liberado())liberadoAte=Date.now()+15*60*1000}
  return{temPin,liberado,definir,remover,entrar,recuperar,bloquear,renovar};
})();
function telaBloqueio(){
  setTitulo('Área do dono');
  return `<div class="card" style="display:flex;flex-direction:column;gap:12px">
    <p><b>Esta área é só do dono da oficina.</b></p>
    <p class="sub">Aqui ficam os preços, os dados da oficina, as cópias de segurança e o resumo financeiro.</p>
    <label>PIN do dono<input id="pinEntrar" type="password" inputmode="numeric" autocomplete="off" maxlength="8" placeholder="••••"></label>
    <div id="pinMsg"></div>
    <button class="btn primary full" data-act="pinEntrar">Entrar</button>
  </div>
  <div id="pinRec"><button class="btn ghost full" data-act="pinEsqueci">Esqueci o PIN</button></div>`;
}
function resumoDono(){
  const ag=new Date(),ini=new Date(ag.getFullYear(),ag.getMonth(),1).toISOString().slice(0,10);
  const doMes=db.os.filter(o=>o.data>=ini);
  const entregues=doMes.filter(o=>o.status==='entregue'),fat=entregues.reduce((s,o)=>s+totalOS(o),0);
  const pronto=db.os.filter(o=>o.status==='pronto').reduce((s,o)=>s+totalOS(o),0);
  const abertos=db.os.filter(o=>o.status==='orcamento'),vAb=abertos.reduce((s,o)=>s+totalOS(o),0);
  const decididos=doMes.filter(o=>o.status!=='orcamento').length,taxa=doMes.length?Math.round(decididos/doMes.length*100):0;
  const ticket=entregues.length?fat/entregues.length:0;
  const pecas=entregues.reduce((s,o)=>s+o.itens.filter(i=>i.tipo==='peca').reduce((a,i)=>a+i.qtd*i.valor,0),0),mao=fat?Math.max(0,entregues.reduce((s,o)=>s+o.itens.filter(i=>i.tipo==='mao').reduce((a,i)=>a+i.qtd*i.valor,0),0)):0;
  const mes=ag.toLocaleDateString('pt-BR',{month:'long'});
  return `<h2>Resumo de ${h(mes)}</h2>
  <div class="stats"><div class="stat"><b class="num">${brl(fat).replace(',00','')}</b><span>Entregue no mês</span></div>
  <div class="stat"><b class="num">${brl(pronto).replace(',00','')}</b><span>Pronto, a receber</span></div>
  <div class="stat"><b class="num">${brl(vAb).replace(',00','')}</b><span>${abertos.length} orçamento(s) em aberto</span></div></div>
  <div class="card small" style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
    <span>Serviços entregues: <b>${entregues.length}</b></span><span>Ticket médio: <b>${brl(ticket)}</b></span>
    <span>Aprovação de orçamentos: <b>${taxa}%</b></span><span>Peças / mão de obra: <b>${brl(pecas).replace(',00','')} / ${brl(mao).replace(',00','')}</b></span>
  </div>`;
}
function secaoPin(){
  if(!Dono.temPin())return `<h2>PIN do dono</h2><div class="card" style="display:flex;flex-direction:column;gap:10px">
    <p class="sub">Crie um PIN para que só o dono mexa em preços, descontos, nas configurações e possa apagar serviços. A equipe continua usando o app normalmente.</p>
    <div class="fields"><label>Novo PIN (4 a 8 números)<input id="pinNovo" type="password" inputmode="numeric" maxlength="8" autocomplete="new-password"></label>
    <label>Repita o PIN<input id="pinNovo2" type="password" inputmode="numeric" maxlength="8" autocomplete="new-password"></label></div>
    <div id="pinCriarMsg"></div><button class="btn primary full" data-act="pinCriar">Criar PIN</button></div>`;
  return `<h2>PIN do dono</h2><div class="card" style="display:flex;flex-direction:column;gap:10px">
    <p class="sub">PIN ativo. A área do dono se tranca sozinha depois de 15 minutos sem uso.</p>
    <div id="pinRemover" class="btns"><button class="btn" data-act="pinTrocar">Trocar PIN</button><button class="btn ghost danger" data-act="pinPedirRemover">Remover PIN</button></div></div>`;
}

