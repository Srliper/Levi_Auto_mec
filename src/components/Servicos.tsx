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
    <section id="servicos" aria-labelledby="servTitulo" className="px-4 py-24 md:py-32">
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
                <button type="button" onClick={() => agendar(s.nome)} onPointerMove={luz} aria-label={`${s.nome}: agendar este serviço`}
                  className="servico spot group relative flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-2xl bg-grafite text-left ring-1 ring-linha transition-[transform,box-shadow] duration-500 ring-inset hover:-translate-y-1.5 hover:shadow-ambar active:scale-[.98]">
                  {/* "Foto" do serviço: arte com o ícone gigante, brilho laranja e ciano */}
                  <span aria-hidden="true" className="relative block h-40 overflow-hidden bg-[radial-gradient(90%_120%_at_80%_0%,rgb(255_122_26/.28),transparent_60%),radial-gradient(70%_90%_at_0%_100%,rgb(34_228_255/.16),transparent_60%),linear-gradient(160deg,#1c212a,#0c0f14)]">
                    <span className="hero-grade absolute inset-0 opacity-60" />
                    <Icone className="absolute -right-4 -bottom-6 size-44 text-white/[.07] transition-transform duration-700 group-hover:scale-110 group-hover:-rotate-6" strokeWidth={1} />
                    <Icone className="absolute top-1/2 left-1/2 size-16 -translate-1/2 text-ambar-claro drop-shadow-[0_0_18px_rgb(255_122_26/.7)] transition-transform duration-500 group-hover:scale-110" strokeWidth={1.4} />
                    {s.destaque && <span className="absolute top-3 left-3 rounded-md bg-ciano/15 px-2 py-1 text-[.68rem] font-bold tracking-widest text-ciano uppercase ring-1 ring-ciano/40 ring-inset">Mais pedido</span>}
                  </span>
                  <span className="relative flex flex-1 flex-col px-5 pt-9 pb-5">
                    <span aria-hidden="true" className="absolute -top-7 left-5 grid size-14 place-items-center rounded-full bg-linear-135 from-ambar to-laranja text-white shadow-[0_8px_24px_rgb(255_122_26/.45)] ring-4 ring-grafite">
                      <Icone className="size-6" strokeWidth={2} />
                    </span>
                    <b className="font-titulo text-xl font-bold tracking-wide uppercase">{s.nome}</b>
                    <span className="mt-1.5 flex-1 text-[.93rem] text-texto-2">{s.texto}</span>
                    <span className="mt-4 flex items-center justify-between gap-2 text-[.82rem] font-bold tracking-wider uppercase">
                      <span className="text-verde normal-case tracking-normal">{s.preco ? `A partir de R$ ${s.preco}` : 'Orçamento grátis'}</span>
                      <span className="inline-flex items-center gap-1 text-ambar">Agendar <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" /></span>
                    </span>
                  </span>
                </button>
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
                <span className="relative mb-4 grid size-16 place-items-center rounded-full text-ambar ring-2 ring-ambar/50 transition-[box-shadow,transform] duration-500 group-hover:scale-110 group-hover:shadow-[0_0_30px_rgb(255_122_26/.5)]" aria-hidden="true">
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
