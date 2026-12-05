'use client';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AlertTriangle, Check, ClipboardList, Cog, Flag, KeyRound, PackageSearch, ShieldCheck, Smartphone, Wrench, type LucideIcon } from 'lucide-react';
import { ETAPAS, ErroRastreio, buscarRastreio, extrairToken, type Rastreio } from '@/lib/rastreio';
import { IconeZap, ZapLink } from './Zap';
import Revelar from './Revelar';

const ICONES: LucideIcon[] = [ClipboardList, ShieldCheck, Wrench, KeyRound, Flag];
type Tela = 'nada' | 'carregando' | 'erro' | 'card';
interface Pista { ax: number; ay: number; bx: number; by: number; vertical: boolean }

const DEMO: Array<Pick<Rastreio, 'status' | 'peca'>> = [
  { status: 'orcamento' }, { status: 'aprovado' },
  { status: 'andamento', peca: { desc: 'Pastilha de freio dianteira', previsao: 'hoje à tarde' } },
  { status: 'andamento' }, { status: 'pronto' }
];

function CarroMini() {
  return (
    <svg viewBox="0 0 64 32" className="h-6 w-12 drop-shadow-[0_0_10px_rgb(245_166_35/.6)]" aria-hidden="true">
      <path d="M4 22v-5l6-7h22l9 7 15 2c3 .5 4 2 4 4v2H4z" fill="#ff6b00" />
      <path d="M14 11h9v6H10zM26 11h5l7 6H26z" fill="#0a0a0a" opacity=".55" />
      <circle cx="16" cy="24" r="5" fill="#0a0a0a" stroke="#ff6b00" strokeWidth="2" />
      <circle cx="48" cy="24" r="5" fill="#0a0a0a" stroke="#ff6b00" strokeWidth="2" />
    </svg>
  );
}

// Linha do tempo com a pista ligando o primeiro ao último ícone e o carro andando até a etapa atual
function Trilho({ atual }: { atual: number }) {
  const caixa = useRef<HTMLDivElement>(null);
  const [pista, setPista] = useState<Pista | null>(null);
  const [andando, setAndando] = useState(true);
  const reduz = useReducedMotion();
  const p = atual / (ETAPAS.length - 1);

  useLayoutEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const medir = () => {
      const ic = el.querySelectorAll<HTMLElement>('.etapa__ico');
      const base = el.getBoundingClientRect();
      const a = ic[0]!.getBoundingClientRect(), b = ic[ic.length - 1]!.getBoundingClientRect();
      const ax = a.left + a.width / 2 - base.left, ay = a.top + a.height / 2 - base.top;
      const bx = b.left + b.width / 2 - base.left, by = b.top + b.height / 2 - base.top;
      setPista({ ax, ay, bx, by, vertical: Math.abs(bx - ax) < Math.abs(by - ay) });
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    setAndando(true);
    const t = setTimeout(() => setAndando(false), reduz ? 0 : 1500);
    return () => clearTimeout(t);
  }, [atual, reduz]);

  const v = pista?.vertical;
  // Na vertical (celular) a pista fica numa faixa própria à esquerda; na horizontal, o carro anda acima dos ícones
  const LANE = 18;
  const pistaEstilo = !pista ? { display: 'none' } : v
    ? { left: LANE - 2, top: pista.ay, width: 4, height: pista.by - pista.ay }
    : { left: pista.ax, top: pista.ay - 2, width: pista.bx - pista.ax, height: 4 };
  const carro = !pista ? null : v
    ? { left: LANE, top: pista.ay + p * (pista.by - pista.ay), rotate: 90 }
    : { left: pista.ax + p * (pista.bx - pista.ax), top: pista.ay - 40, rotate: 0 };

  return (
    <div ref={caixa} className="relative mt-6">
      <div aria-hidden="true" className="absolute rounded-full bg-white/10" style={pistaEstilo}>
        <motion.span className={`absolute inset-0 rounded-full bg-linear-to-r from-laranja to-ambar-claro ${v ? 'origin-top' : 'origin-left'}`}
          initial={false} animate={v ? { scaleY: p, scaleX: 1 } : { scaleX: p, scaleY: 1 }} transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }} />
      </div>
      {carro && (
        <motion.span aria-hidden="true" className="trilho__carro pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2"
          initial={false} animate={carro} transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}>
          <span className={`block ${andando ? 'motion-safe:animate-quicar' : ''}`}><CarroMini /></span>
        </motion.span>
      )}
      <ol className="grid gap-5 pl-12 md:grid-cols-5 md:gap-2 md:pt-14 md:pl-0">
        {ETAPAS.map((e, n) => {
          const estado = n < atual ? 'feito' : n === atual ? 'agora' : 'pendente';
          const Icone = ICONES[n]!;
          return (
            <li key={e.k} className="etapa flex items-start gap-3 md:flex-col md:items-center md:text-center" data-etapa={e.k} data-estado={estado}
              aria-current={estado === 'agora' ? 'step' : undefined}>
              <span aria-hidden="true" className={`etapa__ico relative z-[1] grid size-11 shrink-0 place-items-center rounded-full transition-[background-color,color,box-shadow] duration-500 ${
                estado === 'feito' ? 'bg-ambar text-preto' : estado === 'agora' ? 'bg-grafite-3 text-ambar ring-2 ring-ambar shadow-[0_0_0_6px_rgb(245_166_35/.15)]' : 'bg-grafite-3 text-texto-3 ring-1 ring-linha-forte'}`}>
                {estado === 'feito' ? <Check className="size-5" strokeWidth={3} /> : <Icone className="size-5" />}
                {estado === 'agora' && <span className="absolute inset-0 rounded-full ring-2 ring-ambar motion-safe:animate-ping" />}
              </span>
              <span className="pt-1.5 md:pt-0">
                <b className={`block text-[.95rem] ${estado === 'pendente' ? 'text-texto-3' : 'text-white'}`}>{e.titulo}</b>
                {estado === 'agora' && <small className="mt-0.5 block text-[.85rem] text-texto-2">{e.texto}</small>}
                <span className="sr-only">{estado === 'feito' ? ' (concluída)' : estado === 'agora' ? ' (etapa atual)' : ' (a fazer)'}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

// Carro pronto: o cliente paga direto na conta da oficina pelo Pix copia e cola (sem taxa, sem intermediário)
function PagarPix({ cc, valor }: { cc: string; valor?: string }) {
  const [msg, setMsg] = useState('');
  const copiar = () => {
    const ok = () => setMsg('Código copiado! Agora cole no app do seu banco, em "Pix copia e cola".');
    try { navigator.clipboard.writeText(cc).then(ok, () => setMsg(cc)); } catch { setMsg(cc); }
  };
  return (
    <div id="rastPix" className="mt-6 flex flex-col items-start gap-3 rounded-2xl bg-verde/10 p-4 ring-1 ring-verde/40 ring-inset sm:flex-row sm:items-center">
      <p className="grow"><b className="block text-lg">Pague com Pix{valor ? `: ${valor}` : ''}</b>
        <span className="text-sm text-texto-2">O valor cai direto na conta da oficina.</span></p>
      <button type="button" onClick={copiar} className="btn btn-primario btn-sm">Copiar código Pix</button>
      {msg && <p role="status" className="w-full text-sm break-all text-verde sm:order-last">{msg}</p>}
    </div>
  );
}

export default function Rastreamento() {
  const reduz = useReducedMotion();
  const [codigo, setCodigo] = useState('');
  const [tela, setTela] = useState<Tela>('nada');
  const [erro, setErro] = useState('');
  const [dados, setDados] = useState<Rastreio | null>(null);
  const [anuncio, setAnuncio] = useState('');
  const timers = useRef<{ poll?: ReturnType<typeof setInterval>; demo?: ReturnType<typeof setTimeout>; ctrl?: AbortController }>({});
  const ultimo = useRef(-1);
  const campo = useRef<HTMLInputElement>(null);

  const parar = useCallback(() => {
    clearInterval(timers.current.poll); clearTimeout(timers.current.demo); timers.current.ctrl?.abort();
    timers.current = {};
  }, []);
  useEffect(() => parar, [parar]);

  const mostrar = useCallback((d: Rastreio) => {
    const i = Math.max(0, ETAPAS.findIndex((e) => e.k === d.status));
    setDados(d); setTela('card');
    if (i !== ultimo.current) {
      const e = ETAPAS[i]!;
      setAnuncio('');
      setTimeout(() => setAnuncio(`Situação do ${d.veiculo || 'carro'}: ${e.titulo}. ${e.texto}${d.peca ? ' Aguardando peça.' : ''}`), 60);
    }
    ultimo.current = i;
  }, []);
  const falhar = (t: string) => { setErro(t); setTela('erro'); };

  const consultar = useCallback(async (token: string, silencioso: boolean) => {
    const ctrl = new AbortController();
    timers.current.ctrl = ctrl;
    if (!silencioso) { setTela('carregando'); ultimo.current = -1; }
    try {
      const [d] = await Promise.all([buscarRastreio(token, ctrl.signal), new Promise((r) => setTimeout(r, silencioso ? 0 : 700))]);
      if (d) mostrar(d);
      else if (!silencioso) falhar('Não encontramos este carro. Confira o link ou peça um novo à oficina.');
    } catch (e) {
      if (ctrl.signal.aborted || silencioso) return;
      falhar(e instanceof ErroRastreio ? e.message : 'Não foi possível consultar agora. Verifique a internet e tente de novo.');
    }
  }, [mostrar]);

  const acompanhar = useCallback((token: string) => {
    parar();
    consultar(token, false);
    // Atualiza a cada 30 s enquanto a página estiver visível
    timers.current.poll = setInterval(() => { if (document.visibilityState === 'visible') consultar(token, true); }, 30000);
  }, [consultar, parar]);

  // Demonstração: o "mecânico" avança as etapas sozinho
  const demonstracao = () => {
    parar();
    setTela('carregando');
    ultimo.current = -1;
    let n = 0;
    const passo = () => {
      const agora = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      mostrar({ demo: true, num: '0042', veiculo: 'VW Gol 1.0 2015', placa: 'ABC1D23', atualizado: 'hoje, ' + agora, ...DEMO[n]! });
      n++;
      if (n < DEMO.length) timers.current.demo = setTimeout(passo, reduz ? 2500 : 3200);
    };
    timers.current.demo = setTimeout(passo, 900);
  };

  // Link direto: site/?t=CODIGO#rastrear abre o acompanhamento
  useEffect(() => {
    const t = extrairToken(location.search);
    if (t) { setCodigo(t); acompanhar(t); }
  }, [acompanhar]);

  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    const v = codigo.trim();
    if (/^demo$/i.test(v)) return demonstracao();
    const token = extrairToken(v);
    if (!token) { falhar('Cole o link de acompanhamento que a oficina mandou no WhatsApp (ou o código que vem depois de "t=").'); campo.current?.focus(); return; }
    acompanhar(token);
  };

  const i = dados ? Math.max(0, ETAPAS.findIndex((e) => e.k === dados.status)) : 0;
  return (
    <section id="rastrear" aria-labelledby="rastTitulo" className="bg-grafite-2 px-4 py-24 md:py-32">
      <div className="mx-auto max-w-[1000px]">
        <Revelar className="mb-10 max-w-[680px]">
          <p className="sobretitulo">Em tempo real</p>
          <h2 id="rastTitulo" className="mt-3 text-[clamp(1.8rem,5vw,3rem)] font-bold">Acompanhe seu carro na oficina</h2>
          <p className="mt-4 text-texto-2 md:text-lg">Quando seu carro entra, a oficina manda pelo WhatsApp um link de acompanhamento. Cole aqui o link (ou o código dele) e veja cada etapa do conserto. A página se atualiza sozinha.</p>
        </Revelar>

        <Revelar>
          <form id="rastForm" noValidate onSubmit={enviar} className="vidro rounded-2xl p-4 md:p-5">
            <label htmlFor="rastCodigo" className="mb-2 block text-sm font-semibold">Link ou código de acompanhamento</label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input ref={campo} id="rastCodigo" className="campo-input" type="text" inputMode="url" autoComplete="off" spellCheck={false}
                placeholder="Cole aqui o link que chegou no WhatsApp" aria-describedby="rastDica" value={codigo} onChange={(e) => setCodigo(e.target.value)} />
              <button className="btn btn-primario shrink-0" type="submit">Acompanhar</button>
            </div>
            <p id="rastDica" className="mt-3 text-sm text-texto-2">
              Ainda não tem um carro na oficina?{' '}
              <button type="button" id="rastDemo" onClick={demonstracao} className="min-h-11 cursor-pointer font-bold text-ambar underline underline-offset-4 hover:text-ambar-claro">Veja uma demonstração</button>
            </p>
          </form>
        </Revelar>

        <Revelar>
          <div id="testarApp" className="mt-4 flex flex-col gap-4 rounded-2xl bg-grafite p-4 ring-1 ring-linha ring-inset sm:flex-row sm:items-center md:p-5">
            <Smartphone className="size-9 shrink-0 text-ambar" strokeWidth={1.5} aria-hidden="true" />
            <div className="flex-1">
              <p className="font-semibold">Conheça o app da oficina</p>
              <p className="mt-1 text-sm text-texto-2">É por ele que a Levi faz o orçamento, manda o link de acompanhamento e cobra com Pix. Abra a versão de teste, com dados de exemplo, e mexa à vontade: nada vai para o app de verdade.</p>
            </div>
            <a href="/teste/" target="_blank" rel="noopener" className="btn btn-primario btn-sm shrink-0">Testar o app</a>
          </div>
        </Revelar>

        <p id="rastAnuncio" className="sr-only" aria-live="polite">{anuncio}</p>
        <div className="mt-6" aria-busy={tela === 'carregando'}>
          <AnimatePresence mode="wait">
            {tela === 'carregando' && (
              <motion.div key="c" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid justify-items-center gap-4 rounded-2xl bg-grafite p-8 text-center ring-1 ring-linha ring-inset">
                <div className="relative h-16 w-24" aria-hidden="true">
                  <Cog className="absolute top-0 left-0 size-14 text-ambar motion-safe:animate-girar-rapido" strokeWidth={1.5} />
                  <Cog className="absolute right-0 bottom-0 size-9 text-ambar/60 motion-safe:animate-[girar_2.4s_linear_infinite_reverse]" strokeWidth={1.5} />
                </div>
                <p className="font-semibold">Procurando seu carro na oficina…</p>
                <div className="grid w-full max-w-sm gap-2" aria-hidden="true">
                  {[100, 80, 60].map((w) => (
                    <span key={w} style={{ width: `${w}%` }} className="h-3 rounded-full bg-[linear-gradient(90deg,#232323_25%,#3a3a3a_50%,#232323_75%)] bg-[length:200%_100%] motion-safe:animate-brilhar" />
                  ))}
                </div>
              </motion.div>
            )}
            {tela === 'erro' && (
              <motion.p key="e" id="rastErro" role="alert" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="flex items-start gap-3 rounded-2xl bg-perigo/10 p-4 text-[#ffb3ab] ring-1 ring-perigo/40 ring-inset">
                <AlertTriangle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />{erro}
              </motion.p>
            )}
            {tela === 'card' && dados && (
              <motion.article key="k" aria-labelledby="rastVeiculo" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="rounded-3xl bg-grafite p-5 ring-1 ring-linha ring-inset md:p-8">
                <header className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="font-num text-xs tracking-wider text-texto-3">{dados.demo ? 'Demonstração · ' : ''}Serviço nº {dados.num ?? ''}</p>
                    <h3 id="rastVeiculo" className="mt-1 mb-2 text-2xl font-bold">{dados.veiculo || 'Seu carro'}</h3>
                    {dados.placa && <span className="placa"><i>BRASIL</i><b>{dados.placa}</b></span>}
                  </div>
                  <p className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-bold ring-1 ring-inset ${i >= 3 ? 'bg-verde/10 text-verde ring-verde/40' : 'bg-ambar/10 text-ambar ring-ambar/40'}`}>
                    <span className="relative flex size-2.5" aria-hidden="true"><span className="absolute inline-flex size-full rounded-full bg-current opacity-60 motion-safe:animate-ping" /><span className="relative size-2.5 rounded-full bg-current" /></span>
                    {ETAPAS[i]!.titulo}
                  </p>
                </header>
                {dados.peca && (
                  <p className="mt-4 flex items-start gap-2 rounded-xl bg-ambar/10 p-3 text-sm text-ambar-claro ring-1 ring-ambar/30 ring-inset">
                    <PackageSearch className="size-5 shrink-0" aria-hidden="true" />
                    Aguardando peça: {dados.peca.desc}{dados.peca.previsao ? `, previsão de chegada ${dados.peca.previsao}` : ''}.
                  </p>
                )}
                <Trilho atual={i} />
                {dados.pix && <PagarPix cc={dados.pix.cc} valor={dados.pix.valor} />}
                <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-linha pt-5">
                  <p className="text-sm text-texto-3">{dados.atualizado ? `Atualizado em ${dados.atualizado}. Esta tela se atualiza sozinha.` : ''}</p>
                  <ZapLink className="btn btn-zap btn-sm" numero={dados.tel}
                    texto={`Olá! Sobre o meu ${dados.veiculo || 'carro'}${dados.placa ? ` (placa ${dados.placa})` : ''}: `}>
                    <IconeZap /> Falar com a oficina
                  </ZapLink>
                </footer>
              </motion.article>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
