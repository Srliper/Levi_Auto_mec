// Configuração, dados salvos no celular, utilidades e navegação.
// Os arquivos js/ são carregados em ordem pelo index.html e compartilham as mesmas variáveis.
// ===== CONFIGURAÇÃO (edite aqui) =====
const APP_NOME='Oficina na Mão';
const APP_VERSAO='1.6';
const DESENVOLVEDOR=(window.VAZ_CONFIG&&window.VAZ_CONFIG.desenvolvedor)||'';  // em config.js
const CONTATO_DEV=(window.VAZ_CONFIG&&window.VAZ_CONFIG.contatoDev)||'';       // em config.js
// Backup na nuvem (Supabase): endereço e chave ficam no config.js da raiz do site.
// As chaves ficam em config.js (o mesmo arquivo serve para o app e para o painel /admin).
// Versão de teste (pasta /teste): dados de exemplo, nada vai para a nuvem e tudo fica separado do app de verdade.
const TESTE=!!window.MODO_TESTE;
const chave=k=>TESTE?'teste-'+k:k; // nomes do que fica guardado no celular
const NUVEM_URL=TESTE?'':(window.VAZ_CONFIG&&window.VAZ_CONFIG.nuvemUrl)||'';
const NUVEM_CHAVE=TESTE?'':(window.VAZ_CONFIG&&window.VAZ_CONFIG.nuvemChave)||'';
const OFICINA_INICIAL={nome:'Auto Mecânica Levi',sigla:'LEVI',dono:'Levi',tel:'(15) 99766-0572',tel2:'(15) 99685-2338',end:'Av. Viticultores, 258 - Vila Rica, São Miguel Arcanjo - SP, 18230-000',
  mapa:(window.VAZ_CONFIG&&window.VAZ_CONFIG.mapa)||'', // link do Google Maps ("Como chegar")
  insta:(window.VAZ_CONFIG&&window.VAZ_CONFIG.instagram)||'', // link do Instagram da oficina
  horario:['Fechado','09:00–18:00','09:00–18:00','09:00–18:00','09:00–18:00','09:00–18:00','09:00–18:00'], // domingo..sábado (ficha do Google); muda em Ajustes
  cor:'levi',logo:'',
  catalogo:[ // preços sugeridos para começar: o Levi confere e ajusta em Ajustes → Serviços e preços
    ['mao','Troca de óleo e filtro',40],['mao','Alinhamento',60],['mao','Balanceamento (4 rodas)',80],['mao','Diagnóstico com scanner',80],
    ['mao','Troca de pastilhas (dianteira)',90],['mao','Troca de amortecedores (par)',200],['mao','Troca de correia dentada',250],['mao','Limpeza de bicos injetores',150],['mao','Revisão completa',220],['mao','Higienização do ar-condicionado',120],
    ['peca','Óleo 5W30 sintético (litro)',48],['peca','Óleo 20W50 mineral (litro)',32],['peca','Filtro de óleo',30],['peca','Filtro de ar',35],['peca','Pastilha de freio dianteira (jogo)',145],['peca','Carga de gás R134a',180],['peca','Filtro de cabine',55]
  ].map(([tipo,desc,valor])=>({tipo,desc,valor}))};
const LOGO_PADRAO='logo.png';
const CORES={levi:['#f28c28','#141416'],ambar:['#e5a01a','#1a1405'],laranja:['#ef6c1a','#1a0d04'],vermelho:['#d6342c','#ffffff'],azul:['#1f6fd6','#ffffff'],verde:['#1f9d55','#ffffff'],amarelo:['#f2c919','#1a1505']};
// =====================================
const KEY=chave('oficina-na-mao-v1');
const STATUS={orcamento:'Orçamento',aprovado:'Aprovado',andamento:'Em serviço',pronto:'Pronto p/ retirar',entregue:'Entregue'};
const ORDEM=['orcamento','aprovado','andamento','pronto','entregue'];
const uid=()=>Math.random().toString(36).slice(2,9);
const h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const brl=v=>(Number(v)||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const dataBR=iso=>{if(!iso)return'';const[y,m,d]=iso.split('-');return`${d}/${m}/${y}`};
const hoje=()=>{const t=new Date();t.setMinutes(t.getMinutes()-t.getTimezoneOffset());return t.toISOString().slice(0,10)};
const diasAtras=n=>{const t=new Date();t.setDate(t.getDate()-n);t.setMinutes(t.getMinutes()-t.getTimezoneOffset());return t.toISOString().slice(0,10)};
const mesesDesde=iso=>{const a=new Date(iso+'T12:00:00'),b=new Date();return (b-a)/(1000*60*60*24*30.44)};
const km=v=>v?Number(v).toLocaleString('pt-BR')+' km':'';
const placaHTML=p=>`<span class="placa" aria-label="Placa ${h(p)}"><i>BRASIL</i><b>${h(p)}</b></span>`;
const soDig=s=>String(s||'').replace(/\D/g,'');
// No computador abre o WhatsApp Web direto na conversa; no celular abre o aplicativo do WhatsApp.
const ehCelular=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
const zapLink=(tel,txt)=>{let d=soDig(tel);if(d&&d.length<=11)d='55'+d;const t=txt?encodeURIComponent(txt):'';return ehCelular?`https://wa.me/${d}${t?'?text='+t:''}`:`https://web.whatsapp.com/send?phone=${d}${t?'&text='+t:''}`};

function seed(){
  const c=[['c1','João Batista Rodrigues','(15) 90000-0001'],['c2','Maria Aparecida Souza','(15) 90000-0002'],['c3','Carlos Henrique Lima','(15) 90000-0003'],['c4','Ana Paula Ferreira','(15) 90000-0004'],['c5','Sebastião Oliveira','(15) 90000-0005']].map(([id,nome,tel])=>({id,nome,tel}));
  const k=[['k1','c1','FQX2B41','VW Gol 1.0','2015','Prata'],['k2','c2','GHT5C12','Chevrolet Onix 1.4','2019','Branco'],['k3','c3','EJK8D90','Fiat Strada 1.4','2017','Vermelha'],['k4','c3','DSA3F27','Fiat Uno Mille','2010','Branco'],['k5','c4','GAB1E55','Hyundai HB20 1.0','2020','Preto'],['k6','c5','FMN7A08','VW Saveiro 1.6','2014','Prata']].map(([id,clienteId,placa,modelo,ano,cor])=>({id,clienteId,placa,modelo,ano,cor}));
  const P='peca',M='mao';
  const os=[
    [1,'k4',260,148200,'Troca de óleo e filtros','entregue',[[P,'Óleo 20W50 mineral (litro)',4,32],[P,'Filtro de óleo',1,28],[P,'Filtro de ar',1,35],[M,'Troca de óleo e filtros',1,40]]],
    [2,'k6',210,121500,'Embreagem patinando','entregue',[[P,'Kit embreagem (platô, disco e rolamento)',1,690],[P,'Fluido de freio DOT4',1,32],[M,'Troca do kit de embreagem',1,380]]],
    [3,'k1',120,85300,'Barulho ao frear','entregue',[[P,'Pastilha de freio dianteira (jogo)',1,145],[M,'Troca de pastilhas e limpeza',1,90]]],
    [4,'k2',40,40100,'Revisão dos 40 mil km','entregue',[[P,'Óleo 5W30 sintético (litro)',4,48],[P,'Filtro de óleo',1,38],[P,'Filtro de combustível',1,45],[P,'Jogo de velas',1,120],[M,'Revisão completa',1,220]]],
    [5,'k3',6,96750,'Batida seca na suspensão dianteira','pronto',[[P,'Amortecedor dianteiro',2,310],[P,'Kit batente e coifa',2,65],[M,'Troca de amortecedores',1,200]]],
    [6,'k5',2,52400,'Chiado no motor ao ligar','andamento',[[P,'Correia do alternador',1,85],[P,'Tensor da correia',1,160],[M,'Troca de correia e tensor',1,120]]],
    [7,'k1',1,88900,'Carro puxando para a direita','aprovado',[[M,'Alinhamento',1,60],[M,'Balanceamento (4 rodas)',1,80]]],
    [8,'k6',0,128400,'Ar-condicionado não gela','orcamento',[[P,'Carga de gás R134a',1,180],[P,'Filtro de cabine',1,55],[M,'Teste de vazamento e higienização',1,150]]],
  ].map(([num,carroId,dias,kmv,relato,status,itens])=>({id:uid(),num,carroId,data:diasAtras(dias),km:kmv,relato,status,desconto:0,obs:'',itens:itens.map(([tipo,desc,qtd,valor])=>({tipo,desc,qtd,valor}))}));
  const agenda=[[0,'09:00','c2','k2','Troca de óleo e filtros'],[0,'14:30','c4','k5','Barulho na suspensão'],[1,'08:30','c1','k1','Revisão completa']]
    .map(([d,hora,clienteId,carroId,obs])=>{const t=new Date();t.setDate(t.getDate()+d);t.setMinutes(t.getMinutes()-t.getTimezoneOffset());const cl=c.find(x=>x.id===clienteId),kk=k.find(x=>x.id===carroId);
      return {id:uid(),data:t.toISOString().slice(0,10),hora,nome:cl.nome,tel:cl.tel,placa:kk.placa,veiculo:kk.modelo,servico:obs,obs:'',status:'marcado'}});
  return {cfg:{...JSON.parse(JSON.stringify(OFICINA_INICIAL)),horario:[...OFICINA_INICIAL.horario],demo:true,pixTipo:'email',pixChave:'pix@exemplo.com.br',meses:6,validade:7,garantia:90,seq:8},clientes:c,carros:k,os,agenda};
}
// App de verdade: começa sem clientes, já com nome, telefone, endereço, logo e preços do Levi.
function vazio(){return {cfg:{...JSON.parse(JSON.stringify(OFICINA_INICIAL)),demo:false,meses:6,validade:7,garantia:90,seq:0},clientes:[],carros:[],os:[],equipe:[],agenda:[]}}
function load(){try{const s=localStorage.getItem(KEY);return s?JSON.parse(s):null}catch(e){return null}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){}try{Nuvem.marcarAlterado();Sync.detectar();Rastreio.verificar()}catch(e){/* antes de a nuvem iniciar */}}
let db=load()||(TESTE?seed():vazio());
db.equipe=db.equipe||[];db.agenda=db.agenda||[];
db.cfg={...JSON.parse(JSON.stringify(OFICINA_INICIAL)),...db.cfg};
if(!db.cfg.v3){db.cfg.cor='levi';db.cfg.v3=true;save()}
function aplicarMarca(){const c=CORES[db.cfg.cor]||CORES.ambar,R=document.documentElement.style;R.setProperty('--accent',c[0]);R.setProperty('--accent-ink',c[1]);
  const casa=st.view==='os',lg=document.getElementById('logo'),src=db.cfg.logo||(db.cfg.semLogoPadrao?'':LOGO_PADRAO);if(src&&lg.getAttribute('src')!==src)lg.src=src;lg.alt=db.cfg.nome;lg.hidden=!casa||!src;document.getElementById('marca').hidden=true;document.getElementById('faixaTeste').hidden=!TESTE;document.getElementById('titulo').hidden=casa&&!!src}

const carro=id=>db.carros.find(x=>x.id===id);
const cliente=id=>db.clientes.find(x=>x.id===id);
const totalOS=o=>Math.max(0,o.itens.reduce((s,i)=>s+(Number(i.qtd)||0)*(Number(i.valor)||0),0)-(Number(o.desconto)||0));
const nOS=n=>String(n).padStart(4,'0');

function lembretes(){
  const out=[];
  for(const k of db.carros){
    const feitas=db.os.filter(o=>o.carroId===k.id&&o.status==='entregue').sort((a,b)=>b.data.localeCompare(a.data));
    const abertas=db.os.some(o=>o.carroId===k.id&&o.status!=='entregue');
    if(!feitas.length)continue;
    const m=mesesDesde(feitas[0].data),est=kmEstimado(k),limKm=Number(feitas[0].km)?Number(feitas[0].km)+(Number(db.cfg.revisaoKm)||10000):null;
    const porKm=est&&limKm&&est>=limKm;
    if((m>=db.cfg.meses-1||porKm)&&!abertas)out.push({k,ult:feitas[0],meses:m,vencido:m>=db.cfg.meses||porKm,porKm,est});
  }
  return out.sort((a,b)=>b.meses-a.meses);
}

// ---------- navegação ----------
let st={view:'os',filtro:'abertas',pilha:[]};
function ir(view,extra={},empilhar=true){if(empilhar)st.pilha.push({...st});st={...st,...extra,view};render();window.scrollTo(0,0)}
function voltar(){const p=st.pilha.pop();if(p){st={...p,pilha:st.pilha};render();window.scrollTo(0,0)}}
function aba(t){st={view:t,filtro:st.filtro,pilha:[]};render();window.scrollTo(0,0)}
function toast(msg){const t=document.createElement('div');t.className='toast';t.textContent=msg;document.body.appendChild(t);setTimeout(()=>t.remove(),2200)}

