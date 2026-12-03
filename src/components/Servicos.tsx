'use client';
import { motion } from 'motion/react';
import { ArrowRight, BadgeCheck, CircleDollarSign, Disc3, Droplet, Gauge, ScanLine, ShieldCheck, Snowflake, ClipboardCheck, Timer, type LucideIcon } from 'lucide-react';
import { SITE, type IconeServico } from '@/data/site';
import { useAgenda } from './AgendaContexto';
import Revelar from './Revelar';

const ICONES: Record<IconeServico, LucideIcon> = { oleo: Droplet, freio: Disc3, roda: Gauge, scanner: ScanLine, ar: Snowflake, revisao: ClipboardCheck };

const MOTIVOS = [
  { titulo: 'Mecânico de confiança', texto: 'Atendimento direto com quem põe a mão no seu carro.', icone: BadgeCheck },
  { titulo: 'Você aprova antes', texto: 'Só fazemos o serviço que você autorizar.', icone: ShieldCheck },
  { titulo: 'Preço transparente', texto: 'Peças e mão de obra separadas no orçamento.', icone: CircleDollarSign },
  { titulo: 'Rápido e acompanhado', texto: 'Siga cada etapa do conserto pelo celular.', icone: Timer }
];

// Luz que segue o mouse: grava a posição em --mx/--my (usado pelo .spot no CSS)
const luz = (e: React.PointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
};

export default function Servicos() {
  const { agendar } = useAgenda();
  return (
    <section id="servicos" aria-labelledby="servTitulo" className="relative overflow-hidden bg-[radial-gradient(50%_40%_at_85%_20%,rgb(255_107_0/.14),transparent_70%),radial-gradient(45%_35%_at_10%_60%,rgb(34_228_255/.10),transparent_70%)] px-4 py-24 md:py-32">
      <div className="mx-auto max-w-[1200px]">
        <Revelar className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-[640px]">
            <p className="sobretitulo">O que fazemos</p>
            <h2 id="servTitulo" className="traco mt-3 text-[clamp(2.2rem,6vw,3.6rem)]">Nossos serviços</h2>
            <p className="mt-4 text-texto-2 md:text-lg">Orçamento grátis e sem compromisso. Você aprova antes de qualquer serviço.</p>
          </div>
          <a href="#agendar" className="btn btn-ghost btn-sm">Agendar agora <ArrowRight aria-hidden="true" /></a>
        </Revelar>

        <ul id="gradeServicos" aria-label="Lista de serviços" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SITE.servicos.map((s, i) => {
            const Icone = ICONES[s.icone];
            return (
              <motion.li key={s.id} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '0px 0px -10% 0px' }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: (i % 3) * 0.07 }}>
                <motion.button type="button" onClick={() => agendar(s.nome)} onPointerMove={luz} aria-label={`${s.nome}: agendar este serviço`}
                  initial="parado" whileHover="em" whileFocus="em" whileTap={{ scale: 0.97 }} variants={{ parado: { y: 0 }, em: { y: -5 } }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  className="servico spot group relative flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-white/20 bg-white/10 text-left shadow-[0_20px_50px_rgb(0_0_0/.35)] backdrop-blur-md transition-[box-shadow,border-color] duration-500 hover:border-ambar/60 hover:shadow-ambar">
                  {/* Arte do serviço: ícone gigante com brilho laranja e ciano */}
                  <span aria-hidden="true" className="relative block h-36 overflow-hidden bg-[radial-gradient(90%_120%_at_80%_0%,rgb(255_107_0/.3),transparent_60%),radial-gradient(70%_90%_at_0%_100%,rgb(34_228_255/.18),transparent_60%)]">
                    <span className="hero-grade absolute inset-0 opacity-50" />
                    <Icone className="absolute -right-4 -bottom-6 size-44 text-white/[.08] transition-transform duration-700 group-hover:scale-110 group-hover:-rotate-6" strokeWidth={1} />
                    <motion.span className="absolute top-1/2 left-1/2 -translate-1/2" variants={{ parado: { scale: 1, rotate: 0 }, em: { scale: [1, 1.28, 1.12], rotate: [0, -8, 0] } }} transition={{ duration: 0.45, ease: 'easeOut' }}>
                      <Icone className="size-16 text-ambar-claro drop-shadow-[0_0_18px_rgb(255_107_0/.7)]" strokeWidth={1.4} />
                    </motion.span>
                    {s.destaque && <span className="absolute top-3 left-3 rounded-md bg-ciano/15 px-2 py-1 text-[.68rem] font-bold tracking-widest text-ciano uppercase ring-1 ring-ciano/40 ring-inset">Mais pedido</span>}
                  </span>
                  <span className="relative flex flex-1 flex-col px-5 pt-9 pb-5">
                    <motion.span aria-hidden="true" variants={{ parado: { scale: 1 }, em: { scale: [1, 1.22, 1.08] } }} transition={{ duration: 0.4, ease: 'easeOut' }}
                      className="absolute -top-7 left-5 grid size-14 place-items-center rounded-full bg-linear-135 from-ambar to-laranja text-white shadow-[0_8px_24px_rgb(255_107_0/.5)] ring-4 ring-[#1a1d23]">
                      <Icone className="size-6" strokeWidth={2} />
                    </motion.span>
                    <b className="font-titulo text-xl font-bold tracking-wide uppercase">{s.nome}</b>
                    <span className="mt-1.5 flex-1 text-[.93rem] text-texto-2">{s.texto}</span>
                    <span className="mt-4 flex items-center justify-between gap-2 text-[.82rem] font-bold tracking-wider uppercase">
                      <span className="text-verde normal-case tracking-normal">{s.preco ? `A partir de R$ ${s.preco}` : 'Orçamento grátis'}</span>
                      <span className="inline-flex items-center gap-1 text-ambar">Agendar <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" /></span>
                    </span>
                  </span>
                </motion.button>
              </motion.li>
            );
          })}
        </ul>

        {/* Por que escolher a Levi */}
        <Revelar className="mt-24 text-center">
          <h2 className="traco mx-auto text-[clamp(1.9rem,5vw,3rem)] [&::after]:mx-auto">Por que escolher a Levi?</h2>
        </Revelar>
        <ul className="mt-12 grid grid-cols-2 gap-y-10 lg:grid-cols-4">
          {MOTIVOS.map((m, i) => {
            const Icone = m.icone;
            return (
              <motion.li key={m.titulo} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.08 }}
                className={`group flex flex-col items-center px-3 text-center md:px-6 ${i % 2 ? 'border-l border-linha' : ''} ${i === 2 ? 'lg:border-l' : ''}`}>
                <span className="relative mb-4 grid size-16 place-items-center rounded-full text-ambar ring-2 ring-ambar/50 transition-[box-shadow,transform] duration-500 group-hover:scale-110 group-hover:shadow-[0_0_30px_rgb(255_107_0/.5)]" aria-hidden="true">
                  <Icone className="size-8" strokeWidth={1.6} />
                </span>
                <h3 className="text-lg">{m.titulo}</h3>
                <p className="mt-1.5 max-w-[24ch] text-sm text-texto-2">{m.texto}</p>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
