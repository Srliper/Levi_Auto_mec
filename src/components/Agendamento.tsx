'use client';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { SITE, OUTRO_SERVICO } from '@/data/site';
import { enviarPedido, pedidoDiretoLigado } from '@/lib/pedido';
import { lerConfig } from '@/lib/config';
import { CHAVE_LS, dataBR, gravar, hojeISO, ler, soDig, zap } from '@/lib/util';
import { useAgenda } from './AgendaContexto';
import { IconeZap } from './Zap';
import Revelar from './Revelar';

const OPCOES = [...SITE.servicos.map((s) => s.nome), OUTRO_SERVICO];

// Regras de cada campo (mensagens em português simples)
const esquema = z.object({
  nome: z.string().trim().min(2, 'Digite seu nome.').max(80),
  tel: z.string().refine((v) => { const n = soDig(v).length; return n >= 10 && n <= 11; }, 'Digite o WhatsApp com DDD, por exemplo (15) 99999-9999.'),
  veiculo: z.string().trim().max(60),
  placa: z.string().refine((v) => !v || /^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(v), 'Placa no formato ABC1234 ou ABC1D23 (ou deixe em branco).'),
  servico: z.string().min(1, 'Escolha o serviço.'),
  detalhe: z.string().trim().max(700),
  data: z.string()
    .refine((v) => !v || v >= hojeISO(), 'Escolha uma data a partir de hoje.')
    .refine((v) => !v || new Date(v + 'T12:00:00').getDay() !== 0, 'Aos domingos a oficina fica fechada. Escolha outro dia.'),
  periodo: z.string(),
  site: z.string() // armadilha para robôs (campo escondido)
});
type Dados = z.infer<typeof esquema>;
interface Cliente { nome?: string; tel?: string; veiculo?: string; placa?: string }
interface PedidoSalvo { codigo: string; servico: string; quando: string }
interface Ok { codigo: string; peloZap: boolean; resumo: string }

const mascaraTel = (v: string) => {
  const d = soDig(v).slice(0, 11);
  return d.length > 10 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length > 6 ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}` : d.length > 2 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : d;
};
function novoCodigo() {
  const a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', r = new Uint8Array(4);
  crypto.getRandomValues(r);
  return SITE.sigla + '-' + Array.from(r, (x) => a[x % a.length]).join('');
}

function Campo({ id, rotulo, obrigatorio, erro, children, className = '' }: { id: string; rotulo: string; obrigatorio?: boolean; erro?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {rotulo} {obrigatorio && <abbr title="obrigatório" className="text-ambar no-underline" aria-hidden="true">*</abbr>}
      </label>
      {children}
      <p id={id + 'Erro'} className="mt-1 min-h-5 text-[.82rem] text-perigo">{erro}</p>
    </div>
  );
}

export default function Agendamento() {
  const { pedido } = useAgenda();
  const [ok, setOk] = useState<Ok | null>(null);
  const [erroGeral, setErroGeral] = useState('');
  const [pedidos, setPedidos] = useState<PedidoSalvo[]>([]);
  const [verPedidos, setVerPedidos] = useState(false);
  const [minData, setMinData] = useState<string>();
  const caixaOk = useRef<HTMLDivElement>(null);
  const appUrl = useRef('/app/');

  const { register, handleSubmit, setValue, getValues, getFieldState, setFocus, reset, formState: { errors, isSubmitting } } = useForm<Dados>({
    resolver: zodResolver(esquema),
    mode: 'onTouched',
    defaultValues: { nome: '', tel: '', veiculo: '', placa: '', servico: '', detalhe: '', data: '', periodo: 'Manhã', site: '' }
  });

  // Dados salvos deste aparelho (para o cliente não digitar de novo)
  useEffect(() => {
    const c = ler<Cliente>(CHAVE_LS + 'cliente', {});
    (['nome', 'tel', 'veiculo', 'placa'] as const).forEach((k) => { if (c[k]) setValue(k, c[k]!); });
    setPedidos(ler<PedidoSalvo[]>(CHAVE_LS + 'pedidos', []));
    setMinData(hojeISO());
    appUrl.current = lerConfig().appUrl;
  }, [setValue]);

  // Botões "Agendar" do site: escolhem o serviço e trazem o foco para o formulário
  useEffect(() => {
    if (!pedido) return;
    setOk(null);
    const nome = pedido.servico;
    if (nome) {
      const existe = OPCOES.includes(nome);
      setValue('servico', existe ? nome : OUTRO_SERVICO, { shouldValidate: true, shouldTouch: true });
      if (!existe) setValue('detalhe', nome);
    }
    const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = setTimeout(() => setFocus(getValues('nome') ? 'data' : 'nome'), reduz ? 0 : 700);
    return () => clearTimeout(t);
  }, [pedido, setValue, setFocus, getValues]);

  useEffect(() => { if (ok) caixaOk.current?.focus(); }, [ok]);

  const mascarar = (campo: 'tel' | 'placa', f: (v: string) => string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setValue(campo, f(e.target.value), { shouldValidate: getFieldState(campo).isTouched });

  const enviar = async (d: Dados) => {
    setErroGeral('');
    if (d.site) return;
    const codigo = novoCodigo();
    const problema = d.servico + (d.detalhe ? ' · ' + d.detalhe : '');
    const quando = d.data ? dataBR(d.data) : 'quando puder';
    const resumo = `Olá! Quero agendar pelo site.\nPedido: ${codigo}\nNome: ${d.nome}\n` + (d.veiculo ? `Carro: ${d.veiculo}\n` : '') + (d.placa ? `Placa: ${d.placa}\n` : '') +
      `Serviço: ${problema}\nDia: ${quando} (${d.periodo.toLowerCase()})`;
    gravar(CHAVE_LS + 'cliente', { nome: d.nome, tel: d.tel, veiculo: d.veiculo, placa: d.placa });

    const concluir = (peloZap: boolean) => {
      const l = [{ codigo, servico: problema.slice(0, 60), quando: d.data ? dataBR(d.data) : 'a combinar' }, ...ler<PedidoSalvo[]>(CHAVE_LS + 'pedidos', [])].slice(0, 10);
      gravar(CHAVE_LS + 'pedidos', l);
      setPedidos(l);
      setOk({ codigo, peloZap, resumo });
    };
    const peloZap = () => { window.open(zap(resumo), '_blank', 'noopener'); concluir(true); };

    if (!pedidoDiretoLigado()) return peloZap();
    try {
      await enviarPedido({
        nome: d.nome, telefone: d.tel, placa: d.placa || null, veiculo: d.veiculo || null, problema,
        preferencia: `${d.data ? dataBR(d.data) : 'Quando puder'} · ${d.periodo} · Pedido ${codigo}`
      });
      concluir(false);
    } catch (e) {
      if (/muitos pedidos/i.test(String((e as Error).message))) { setErroGeral('Muitos pedidos deste aparelho agora. Tente mais tarde ou chame no WhatsApp.'); return; }
      peloZap(); // sem internet ou nuvem fora: manda pelo WhatsApp
    }
  };

  const novo = () => {
    reset({ ...getValues(), servico: '', detalhe: '', data: '', site: '' });
    setOk(null);
    setTimeout(() => setFocus('nome'), 50);
  };

  const inv = (k: keyof Dados) => (errors[k] ? true : undefined);
  return (
    <section id="agendar" aria-labelledby="agTitulo" className="relative overflow-hidden bg-[radial-gradient(80%_60%_at_100%_0%,#21160a,#0a0a0a_60%)] px-4 py-24 md:py-32">
      <div className="mx-auto grid max-w-[1200px] gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <Revelar>
          <p className="sobretitulo">Sem fila, sem ligação</p>
          <h2 id="agTitulo" className="mt-3 text-[clamp(1.8rem,5vw,3rem)] font-bold">Agende seu serviço em 1 minuto</h2>
          <p className="mt-4 text-texto-2 md:text-lg">Preencha o formulário. A oficina recebe na hora e chama você no WhatsApp para confirmar o horário.</p>
          <ol className="mt-8 grid gap-4">
            {['Você conta o que o carro precisa', 'A oficina confirma o dia pelo WhatsApp', 'Você acompanha o conserto por aqui'].map((t, i) => (
              <li key={t} className="flex items-center gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ambar/10 font-num font-black text-ambar ring-1 ring-ambar/40 ring-inset" aria-hidden="true">{i + 1}</span>{t}
              </li>
            ))}
          </ol>
          {pedidos.length > 0 && (
            <div className="mt-8">
              <button type="button" id="meusPedidos" aria-expanded={verPedidos} aria-controls="listaPedidos" onClick={() => setVerPedidos((v) => !v)}
                className="min-h-11 cursor-pointer font-bold text-ambar underline underline-offset-4">
                {verPedidos ? 'Esconder meus pedidos' : 'Ver meus pedidos'}
              </button>
              <div id="listaPedidos" hidden={!verPedidos} className="mt-3 grid gap-2">
                {pedidos.map((p) => (
                  <div key={p.codigo} className="flex items-center justify-between gap-3 rounded-xl bg-grafite p-3 text-sm ring-1 ring-linha ring-inset">
                    <div><b className="font-num">{p.codigo}</b><br /><span className="text-texto-2">{p.servico}</span></div>
                    <span className="text-texto-3">{p.quando}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Revelar>

        <Revelar atraso={0.1}>
          <div className="rounded-3xl bg-grafite/80 p-5 shadow-funda ring-1 ring-linha ring-inset backdrop-blur md:p-8">
            <AnimatePresence mode="wait" initial={false}>
              {!ok ? (
                <motion.form key="f" id="formAgendar" noValidate onSubmit={handleSubmit(enviar)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -10 }}>
                  <Campo id="agNome" rotulo="Seu nome" obrigatorio erro={errors.nome?.message}>
                    <input id="agNome" className="campo-input" autoComplete="name" maxLength={80} aria-required="true" aria-invalid={inv('nome')} aria-describedby="agNomeErro" {...register('nome')} />
                  </Campo>
                  <Campo id="agTel" rotulo="WhatsApp" obrigatorio erro={errors.tel?.message}>
                    <input id="agTel" className="campo-input" type="tel" inputMode="tel" autoComplete="tel" maxLength={16} placeholder="(15) 99999-9999" aria-required="true" aria-invalid={inv('tel')} aria-describedby="agTelErro"
                      {...register('tel', { onChange: mascarar('tel', mascaraTel) })} />
                  </Campo>
                  <div className="grid gap-x-4 sm:grid-cols-2">
                    <Campo id="agVeic" rotulo="Veículo">
                      <input id="agVeic" className="campo-input" maxLength={60} placeholder="Ex.: Gol 2015" {...register('veiculo')} />
                    </Campo>
                    <Campo id="agPlaca" rotulo="Placa (opcional)" erro={errors.placa?.message}>
                      <input id="agPlaca" className="campo-input font-mono uppercase" maxLength={8} placeholder="ABC1D23" autoCapitalize="characters" aria-invalid={inv('placa')} aria-describedby="agPlacaErro"
                        {...register('placa', { onChange: mascarar('placa', (v) => v.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 7)) })} />
                    </Campo>
                  </div>
                  <Campo id="agServ" rotulo="Serviço desejado" obrigatorio erro={errors.servico?.message}>
                    <select id="agServ" className="campo-input" aria-required="true" aria-invalid={inv('servico')} aria-describedby="agServErro" {...register('servico')}>
                      <option value="">Escolha um serviço</option>
                      {OPCOES.map((o) => <option key={o} value={o}>{o}</option>)}
                    </select>
                  </Campo>
                  <Campo id="agDetalhe" rotulo="Conte o que está acontecendo (opcional)">
                    <textarea id="agDetalhe" className="campo-input resize-y" rows={3} maxLength={700} placeholder="Ex.: barulho ao frear, luz acesa no painel…" {...register('detalhe')} />
                  </Campo>
                  <div className="grid gap-x-4 sm:grid-cols-2">
                    <Campo id="agData" rotulo="Data preferida" erro={errors.data?.message}>
                      <input id="agData" className="campo-input" type="date" min={minData} aria-invalid={inv('data')} aria-describedby="agDataErro" {...register('data')} />
                    </Campo>
                    <Campo id="agPeriodo" rotulo="Período">
                      <select id="agPeriodo" className="campo-input" {...register('periodo')}>
                        <option>Manhã</option><option>Tarde</option><option>Qualquer horário</option>
                      </select>
                    </Campo>
                  </div>
                  <div className="absolute -left-[9999px] size-px overflow-hidden" aria-hidden="true">
                    <label htmlFor="agSite">Não preencha</label><input id="agSite" tabIndex={-1} autoComplete="off" {...register('site')} />
                  </div>
                  <p id="agErro" role="alert" className="mb-3 text-sm text-perigo empty:hidden">{erroGeral}</p>
                  <button id="agEnviar" type="submit" disabled={isSubmitting} className="btn btn-primario btn-lg w-full disabled:cursor-wait disabled:opacity-70">
                    {isSubmitting ? <>Enviando… <Loader2 className="motion-safe:animate-spin" aria-hidden="true" /></> : <>Enviar pedido <ArrowRight aria-hidden="true" /></>}
                  </button>
                  <p className="mt-3 text-center text-[.82rem] text-texto-3">
                    Seus dados vão só para a oficina responder o pedido. <a className="underline underline-offset-2 hover:text-white" href={appUrl.current + 'privacidade/'}>Privacidade</a>
                  </p>
                </motion.form>
              ) : (
                <motion.div key="ok" id="agOk" ref={caixaOk} tabIndex={-1} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                  className="grid justify-items-center gap-2 py-6 text-center outline-none">
                  <motion.span initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 16 }}>
                    <CheckCircle2 className="size-20 text-verde" strokeWidth={1.5} aria-hidden="true" />
                  </motion.span>
                  <h3 className="mt-2 text-2xl font-bold">Pedido enviado!</h3>
                  <p className="text-texto-2">Guarde o código do seu pedido:</p>
                  <p id="agCodigo" className="rounded-xl bg-black/40 px-5 py-2 font-num text-2xl font-black tracking-widest text-ambar ring-1 ring-ambar/40 ring-inset">{ok.codigo}</p>
                  <p id="agOkTxt" className="max-w-[46ch] text-texto-2">
                    {ok.peloZap
                      ? 'Abrimos o WhatsApp com o pedido pronto: é só tocar em enviar. A oficina responde confirmando o horário.'
                      : 'A oficina recebeu e vai chamar você no WhatsApp para confirmar o horário.'}
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-3">
                    <a id="agZap" className="btn btn-zap" target="_blank" rel="noopener" href={zap(ok.peloZap ? ok.resumo : `Olá! Acabei de fazer o pedido ${ok.codigo} pelo site.`)}>
                      <IconeZap /> <span>{ok.peloZap ? 'Abrir o WhatsApp de novo' : 'Falar agora no WhatsApp'}</span>
                    </a>
                    <button id="agNovo" type="button" className="btn btn-ghost" onClick={novo}>Fazer outro pedido</button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </Revelar>
      </div>
    </section>
  );
}
