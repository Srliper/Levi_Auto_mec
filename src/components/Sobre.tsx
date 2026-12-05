'use client';
import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Check, ChevronDown, MapPin, Navigation, Star } from 'lucide-react';
import { SITE } from '@/data/site';
import { IconeZap, ZapLink } from './Zap';
import Revelar from './Revelar';

const CHECKS = [
  'Orçamento detalhado no WhatsApp, com peças e mão de obra separadas',
  'Só fazemos o serviço que você aprovar',
  'Diagnóstico eletrônico com scanner',
  'Garantia de 90 dias nos serviços',
  'Histórico do seu carro guardado e lembrete de revisão'
];
const FOTOS = [
  { src: '/img/motor-montagem.jpg', alt: 'Motor sendo montado no cofre do carro, com o cabeçote aberto e o coletor de admissão instalado', legenda: 'Motor sendo montado na oficina' },
  { src: '/img/motor-bloco.jpg', alt: 'Bloco do motor pintado de preto, com os quatro pistões novos à mostra', legenda: 'Bloco do motor pronto para a montagem' }
];
const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

// Relógio de ponteiros em tempo real (só no navegador, para não divergir do HTML gerado no build)
function Relogio() {
  const [agora, setAgora] = useState<Date | null>(null);
  useEffect(() => { setAgora(new Date()); const t = setInterval(() => setAgora(new Date()), 1000); return () => clearInterval(t); }, []);
  const h = agora?.getHours() ?? 10, m = agora?.getMinutes() ?? 10, s = agora?.getSeconds() ?? 0;
  return (
    <div className="flex items-center gap-4">
      <svg viewBox="0 0 100 100" className="size-[84px] shrink-0" aria-hidden="true">
        <circle cx="50" cy="50" r="46" fill="#141414" stroke="rgb(255 255 255 / .16)" strokeWidth="2" />
        <path d="M50 8v8M50 84v8M8 50h8M84 50h8" stroke="#ff6b00" strokeWidth="3" strokeLinecap="round" />
        <line x1="50" y1="50" x2="50" y2="28" stroke="#fff" strokeWidth="4" strokeLinecap="round" transform={`rotate(${(h % 12) * 30 + m * 0.5} 50 50)`} />
        <line x1="50" y1="50" x2="50" y2="18" stroke="#b0b0b0" strokeWidth="3" strokeLinecap="round" transform={`rotate(${m * 6 + s * 0.1} 50 50)`} />
        <line className="relogio-s" x1="50" y1="56" x2="50" y2="14" stroke="#ff6b00" strokeWidth="1.5" strokeLinecap="round" transform={`rotate(${s * 6} 50 50)`} />
        <circle cx="50" cy="50" r="3.5" fill="#ff6b00" />
      </svg>
      <div>
        <p className="font-bold text-ambar" suppressHydrationWarning>
          {agora ? `Agora: ${DIAS[agora.getDay()]}, ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}` : 'Agora'}
        </p>
        <ul className="mt-1 text-sm text-texto-2">{SITE.horario.map((l) => <li key={l}>{l}</li>)}</ul>
      </div>
    </div>
  );
}

// O Google Maps só carrega quando a pessoa pede (mais leve e mais privado)
function Mapa() {
  const [ligado, setLigado] = useState(false);
  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-grafite-3 ring-1 ring-linha ring-inset">
      {ligado ? (
        <iframe title={`Mapa: ${SITE.nome}`} src={SITE.google.mapaEmbutido} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen className="size-full border-0" />
      ) : (
        <button type="button" onClick={() => setLigado(true)}
          className="group grid size-full cursor-pointer place-content-center justify-items-center gap-1 bg-[radial-gradient(circle_at_50%_40%,rgb(245_166_35/.15),transparent_60%)] text-center">
          <MapPin className="mb-1 size-9 text-ambar transition-transform group-hover:-translate-y-1" aria-hidden="true" />
          <span className="font-bold">Mostrar o mapa</span>
          <small className="text-texto-3">Carrega o Google Maps</small>
        </button>
      )}
    </div>
  );
}

const titulo = 'mb-4 text-lg font-bold';
const painel = 'h-full rounded-3xl bg-grafite p-6 ring-1 ring-linha ring-inset';

export default function Sobre() {
  return (
    <section id="sobre" aria-labelledby="sobreTitulo" className="px-4 py-24 md:py-32">
      <div className="mx-auto max-w-[1200px]">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <Revelar>
            <figure className="relative">
              <img src="/img/oficina.jpg" alt="Equipe da Auto Mecânica Levi no elevador automotivo da oficina, fazendo sinal de positivo" loading="lazy" width={960} height={720}
                className="aspect-[4/3] w-full rounded-3xl object-cover shadow-funda ring-1 ring-linha" />
              <figcaption>
                <a href={SITE.google.ficha} target="_blank" rel="noopener"
                  className="vidro absolute -bottom-5 left-4 flex items-center gap-3 rounded-2xl px-4 py-3 no-underline shadow-funda transition-transform hover:-translate-y-1 md:left-6">
                  <b className="font-num text-3xl text-ambar">{SITE.google.nota}</b>
                  <span className="text-sm leading-tight">
                    <span className="flex text-ambar" role="img" aria-label="5 estrelas">{[0, 1, 2, 3, 4].map((n) => <Star key={n} className="size-4 fill-current" aria-hidden="true" />)}</span>
                    {SITE.google.total} avaliações no Google
                  </span>
                </a>
              </figcaption>
            </figure>
          </Revelar>
          <Revelar atraso={0.1} className="max-lg:mt-6">
            <p className="sobretitulo">Quem somos</p>
            <h2 id="sobreTitulo" className="traco mt-3 text-[clamp(2rem,5.5vw,3.4rem)]">A oficina da <span className="text-ambar">Vila Rica</span></h2>
            <a href={SITE.google.rota} target="_blank" rel="noopener"
              className="mt-5 inline-flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 px-4 py-3 no-underline backdrop-blur-md transition-colors hover:border-ciano/60">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-ciano/15 text-ciano ring-1 ring-ciano/40 ring-inset"><MapPin className="size-5" aria-hidden="true" /></span>
              <span className="text-sm leading-snug"><b className="block text-white">{SITE.endereco}</b><span className="text-texto-2">Perto de você: toque para traçar a rota</span></span>
            </a>
            <p className="mt-4 text-texto-2 md:text-lg">Oficina de bairro com padrão de concessionária. Na Vila Rica, em São Miguel Arcanjo, {SITE.curto} cuida do seu carro com o atendimento de sempre: olho no olho, explicação clara e preço justo. E com a tecnologia que facilita a sua vida.</p>
            <ul className="mt-6 grid gap-3">
              {CHECKS.map((c, i) => (
                <motion.li key={c} className="flex items-start gap-3" initial={{ opacity: 0, x: -12 }} whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }} transition={{ delay: 0.15 + i * 0.08, duration: 0.5 }}>
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-ambar/15 text-ambar" aria-hidden="true"><Check className="size-4" strokeWidth={3} /></span>
                  {c}
                </motion.li>
              ))}
            </ul>
            <a className="btn btn-ghost mt-8" href={SITE.google.ficha} target="_blank" rel="noopener">Ver avaliações no Google <ArrowRight aria-hidden="true" /></a>
          </Revelar>
        </div>

        <div className="mt-20 grid gap-4 sm:grid-cols-2">
          {FOTOS.map((f, i) => (
            <Revelar key={f.src} atraso={i * 0.08}>
              <figure className="group relative overflow-hidden rounded-3xl ring-1 ring-linha">
                <img src={f.src} alt={f.alt} loading="lazy" width={720} height={720}
                  className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-preto/90 to-transparent p-5 pt-16 font-bold">{f.legenda}</figcaption>
              </figure>
            </Revelar>
          ))}
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          <Revelar>
            <section aria-labelledby="dicasTitulo" className={painel}>
              <h3 id="dicasTitulo" className={titulo}>Dicas da oficina</h3>
              <div className="grid gap-2">
                {SITE.dicas.map((d) => (
                  <details key={d.titulo} className="group rounded-xl bg-white/[.03] ring-1 ring-linha ring-inset open:bg-white/[.05]">
                    <summary className="flex min-h-11 cursor-pointer list-none items-start justify-between gap-3 p-4 [&::-webkit-details-marker]:hidden">
                      <span><b className="block">{d.titulo}</b><small className="text-texto-3">{d.resumo}</small></span>
                      <ChevronDown className="mt-1 size-5 shrink-0 text-ambar transition-transform group-open:rotate-180" aria-hidden="true" />
                    </summary>
                    <p className="px-4 pb-4 text-sm text-texto-2">{d.texto}</p>
                  </details>
                ))}
              </div>
            </section>
          </Revelar>

          <Revelar atraso={0.08}>
            <section aria-labelledby="horaTitulo" className={`${painel} flex flex-col`}>
              <h3 id="horaTitulo" className={titulo}>Horário de funcionamento</h3>
              <Relogio />
              <ZapLink texto="Olá! Vocês estão atendendo hoje?" className="btn btn-zap btn-sm mt-auto self-start max-lg:mt-6">
                <IconeZap /> Confirmar horário
              </ZapLink>
            </section>
          </Revelar>

          <Revelar atraso={0.16}>
            <section aria-labelledby="localTitulo" className={`${painel} flex flex-col gap-4`}>
              <h3 id="localTitulo" className="text-lg font-bold">Onde estamos</h3>
              <Mapa />
              <p><a id="endereco" href={SITE.google.ficha} target="_blank" rel="noopener" className="text-texto-2 underline-offset-4 hover:text-white hover:underline">{SITE.endereco}</a></p>
              <a id="rota" className="btn btn-primario btn-sm self-start" href={SITE.google.rota} target="_blank" rel="noopener">
                <Navigation aria-hidden="true" /> Traçar rota
              </a>
            </section>
          </Revelar>
        </div>
      </div>
    </section>
  );
}
