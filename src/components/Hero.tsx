'use client';
import { useEffect, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react';
import { Bolt, Check, Cog, Gauge, Smartphone, Star, Wrench, type LucideIcon } from 'lucide-react';
import { SITE } from '@/data/site';
import { ETAPAS } from '@/lib/rastreio';
import { IconeZap, ZapLink } from './Zap';

/* Peças metálicas flutuando em camadas: as do fundo pequenas e pouco desfocadas, as da frente grandes e bem
   desfocadas (profundidade de campo). Cada camada anda numa velocidade com o mouse e a rolagem. */
const PECAS: Array<{ Icone: LucideIcon; x: string; y: string; t: number; blur: number; z: number; giro: number; dur: number }> = [
  { Icone: Cog, x: '8%', y: '18%', t: 70, blur: 1.5, z: 0.4, giro: 1, dur: 30 },
  { Icone: Wrench, x: '42%', y: '10%', t: 46, blur: 2, z: 0.3, giro: 0, dur: 9 },
  { Icone: Bolt, x: '30%', y: '78%', t: 38, blur: 1, z: 0.5, giro: 0, dur: 11 },
  { Icone: Cog, x: '88%', y: '72%', t: 150, blur: 6, z: 1.2, giro: -1, dur: 40 },
  { Icone: Gauge, x: '58%', y: '86%', t: 56, blur: 2.5, z: 0.6, giro: 0, dur: 10 },
  { Icone: Cog, x: '-4%', y: '70%', t: 190, blur: 9, z: 1.5, giro: 1, dur: 50 },
  { Icone: Wrench, x: '92%', y: '12%', t: 90, blur: 4, z: 0.9, giro: 0, dur: 12 }
];
// Partículas em posições fixas (iguais no servidor e no navegador)
const PARTICULAS = Array.from({ length: 26 }, (_, i) => ({
  x: (i * 37) % 100, y: 40 + ((i * 53) % 60), s: 1 + (i % 3), d: 10 + (i % 7) * 2, a: -((i * 1.7) % 14), o: 0.25 + (i % 4) * 0.15, ciano: i % 3 === 0
}));

function Peca({ p, mx, my }: { p: (typeof PECAS)[number]; mx: MotionValue<number>; my: MotionValue<number> }) {
  const x = useTransform(mx, (v) => v * -40 * p.z);
  const y = useTransform(my, (v) => v * -30 * p.z);
  const { Icone } = p;
  return (
    <motion.div className="absolute" style={{ left: p.x, top: p.y, x, y, filter: `blur(${p.blur}px)` }}>
      <motion.div animate={p.giro ? { rotate: 360 * p.giro } : { y: [0, -16, 0], rotate: [-8, 8, -8] }}
        transition={{ duration: p.dur, repeat: Infinity, ease: p.giro ? 'linear' : 'easeInOut' }}>
        <Icone style={{ width: p.t, height: p.t }} strokeWidth={1.1}
          className="text-[#aab4c0] opacity-40 drop-shadow-[0_0_18px_rgb(255_107_0/.35)]" />
      </motion.div>
    </motion.div>
  );
}

// Celular 3D mostrando o app da Levi: o carro passa pelas etapas do conserto sozinho
function CelularApp({ mx, my }: { mx: MotionValue<number>; my: MotionValue<number> }) {
  const reduz = useReducedMotion();
  const [etapa, setEtapa] = useState(2);
  useEffect(() => {
    if (reduz) return;
    const t = setInterval(() => setEtapa((e) => (e + 1) % 4), 2600);
    return () => clearInterval(t);
  }, [reduz]);
  const rotY = useTransform(mx, (v) => -16 + v * 18);
  const rotX = useTransform(my, (v) => 8 - v * 14);

  return (
    <div className="relative mx-auto w-[min(300px,74vw)] [perspective:1200px]" aria-hidden="true">
      {/* brilho no chão e anel neon atrás do aparelho */}
      <div className="absolute -inset-10 rounded-full bg-[radial-gradient(circle,rgb(255_107_0/.35),transparent_60%)] blur-2xl" />
      <div className="absolute top-1/2 left-1/2 size-[120%] -translate-1/2 rounded-full border border-ciano/25 shadow-[0_0_60px_rgb(34_228_255/.15)_inset]" />
      <motion.div style={reduz ? { rotateY: -12, rotateX: 6 } : { rotateY: rotY, rotateX: rotX }}
        animate={reduz ? undefined : { y: [0, -14, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="relative aspect-[9/19] rounded-[44px] bg-linear-to-br from-[#5b636e] via-[#20242b] to-[#3a414b] p-[10px] shadow-[0_40px_80px_rgb(0_0_0/.6),0_0_0_1px_rgb(255_255_255/.12)_inset] [transform-style:preserve-3d]">
        <div className="relative size-full overflow-hidden rounded-[35px] bg-[radial-gradient(80%_50%_at_100%_0%,rgb(255_107_0/.25),transparent_70%),radial-gradient(70%_40%_at_0%_100%,rgb(34_228_255/.18),transparent_70%),#07090d] px-3.5 pt-9 pb-4 text-left">
          <span className="absolute top-2.5 left-1/2 h-5 w-20 -translate-x-1/2 rounded-full bg-black" />
          {/* topo do app */}
          <div className="flex items-center gap-2">
            <img src="/img/icone-levi.png" alt="" className="size-7 rounded-md" />
            <span className="font-num text-sm font-black tracking-[.15em]">LEVI</span>
            <span className="ml-auto rounded-full bg-verde/15 px-2 py-0.5 text-[.55rem] font-bold text-verde">AO VIVO</span>
          </div>
          <p className="mt-4 text-[.62rem] tracking-widest text-texto-3 uppercase">Seu carro na oficina</p>
          <div className="mt-1.5 rounded-2xl border border-white/15 bg-white/[.07] p-3 backdrop-blur-md">
            <div className="flex items-center justify-between gap-2">
              <b className="font-titulo text-base font-bold uppercase">VW Gol 1.0</b>
              <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[.6rem] font-bold text-black">ABC1D23</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
              <motion.div className="h-full rounded-full bg-linear-to-r from-ambar to-ciano" animate={{ width: `${((etapa + 1) / 4) * 100}%` }} transition={{ duration: 0.8 }} />
            </div>
          </div>
          <ul className="mt-3 grid gap-1.5">
            {ETAPAS.slice(0, 4).map((e, i) => (
              <li key={e.k} className={`flex items-center gap-2 rounded-xl px-2.5 py-2 text-[.68rem] font-semibold transition-colors duration-500 ${i === etapa ? 'bg-ambar/15 text-white ring-1 ring-ambar/60' : i < etapa ? 'text-texto-2' : 'text-texto-3'}`}>
                <span className={`grid size-5 place-items-center rounded-full transition-colors duration-500 ${i < etapa ? 'bg-ambar text-black' : i === etapa ? 'bg-ambar/20 text-ambar ring-1 ring-ambar' : 'bg-white/5'}`}>
                  {i < etapa ? <Check className="size-3" strokeWidth={3} /> : <span className="size-1.5 rounded-full bg-current" />}
                </span>
                {e.titulo}
              </li>
            ))}
          </ul>
          <div className="mt-3 rounded-2xl border border-white/15 bg-white/[.06] p-3 backdrop-blur-md">
            <p className="text-[.58rem] tracking-widest text-texto-3 uppercase">Orçamento</p>
            {[['Pastilha de freio', 'peça'], ['Disco dianteiro (par)', 'peça'], ['Mão de obra', 'serviço']].map(([n, t]) => (
              <div key={n} className="mt-1.5 flex items-center justify-between text-[.62rem]">
                <span className="text-texto-2">{n}</span><span className="rounded bg-white/5 px-1.5 text-[.52rem] text-texto-3 uppercase">{t}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-2 rounded-2xl border border-ciano/30 bg-ciano/10 p-3">
            <span className="grid size-7 place-items-center rounded-lg bg-ciano/20 text-ciano"><Gauge className="size-4" /></span>
            <span className="text-[.6rem] leading-tight"><b className="block text-white">Próxima revisão</b><span className="text-texto-2">lembrete pelo WhatsApp</span></span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <span className="rounded-xl bg-linear-to-br from-ambar to-laranja py-2 text-center text-[.6rem] font-bold text-white shadow-[0_6px_18px_rgb(255_107_0/.45)]">APROVAR</span>
            <span className="rounded-xl bg-zap/90 py-2 text-center text-[.6rem] font-bold text-[#062b14]">WHATSAPP</span>
          </div>
          <div className="reflexo pointer-events-none absolute inset-0" />
        </div>
      </motion.div>
    </div>
  );
}

export default function Hero() {
  const reduz = useReducedMotion();
  const mx = useMotionValue(0), my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 50, damping: 18 }), smy = useSpring(my, { stiffness: 50, damping: 18 });
  const { scrollY } = useScroll();
  const fundoY = useTransform(scrollY, [0, 900], [0, 180]);

  return (
    <section id="inicio" aria-labelledby="heroTitulo"
      onPointerMove={(e) => { if (reduz || e.pointerType !== 'mouse') return; mx.set(e.clientX / innerWidth - 0.5); my.set(e.clientY / innerHeight - 0.5); }}
      className="fundo-vivo relative flex min-h-svh items-center overflow-hidden px-4 pt-[100px] pb-20 motion-reduce:animate-none">
      {/* Fundo 3D: grade, partículas e peças flutuantes */}
      <motion.div className="pointer-events-none absolute inset-0" style={reduz ? undefined : { y: fundoY }} aria-hidden="true">
        <div className="hero-grade absolute inset-0 opacity-40" />
        {!reduz && PARTICULAS.map((p, i) => (
          <span key={i} className={`particula ${p.ciano ? 'bg-ciano shadow-[0_0_8px_var(--color-ciano)]' : 'bg-ambar shadow-[0_0_8px_var(--color-ambar)]'}`}
            style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.s, height: p.s, ['--d' as string]: `${p.d}s`, ['--a' as string]: `${p.a}s`, ['--o' as string]: p.o }} />
        ))}
        {PECAS.map((p, i) => <Peca key={i} p={p} mx={smx} my={smy} />)}
      </motion.div>

      <div className="relative mx-auto grid w-full max-w-[1200px] items-center gap-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,.85fr)]">
        <motion.div initial="oculto" animate="visivel" variants={{ visivel: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } } }}>
          {[
            <p key="a" className="sobretitulo">Vila Rica · São Miguel Arcanjo-SP</p>,
            <h1 key="b" id="heroTitulo" className="my-5 text-[clamp(2.6rem,9vw,5.6rem)]">
              Cuide do seu carro <span className="block text-ambar [text-shadow:0_0_40px_rgb(255_107_0/.45)]">com quem entende</span>
            </h1>,
            <p key="c" className="max-w-[52ch] text-[clamp(1rem,2.6vw,1.18rem)] text-texto-2">
              Diagnóstico com scanner, orçamento no WhatsApp e o conserto acompanhado em tempo real pelo celular. Tudo na {SITE.nome}.
            </p>,
            <div key="d" className="mt-8 flex flex-wrap gap-3">
              <a href="#agendar" className="btn btn-primario btn-lg brilho-neon max-sm:w-full">
                <Smartphone aria-hidden="true" /> Agendar pelo app
              </a>
              <ZapLink texto="Olá! Vim pelo site e quero um orçamento." className="btn btn-ghost btn-lg max-sm:w-full">
                <IconeZap className="size-5 text-zap" /> WhatsApp
              </ZapLink>
            </div>,
            <a key="e" href="#avaliacoes" className="mt-8 inline-flex items-center gap-3 rounded-2xl border border-white/15 bg-white/[.06] px-4 py-3 no-underline backdrop-blur-md transition-colors hover:border-ambar/50">
              <span className="flex text-ambar" aria-hidden="true">{[0, 1, 2, 3, 4].map((n) => <Star key={n} className="size-4 fill-current" />)}</span>
              <span className="text-sm"><b className="font-num text-ambar">{SITE.google.nota}</b> no Google · {SITE.google.total} avaliações</span>
            </a>
          ].map((filho, i) => (
            <motion.div key={i} variants={{ oculto: { opacity: 0, y: 28 }, visivel: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } } }}>{filho}</motion.div>
          ))}
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.9, y: 40 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 1.1, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}>
          <CelularApp mx={smx} my={smy} />
        </motion.div>
      </div>

      <a href="#motor" aria-label="Rolar para baixo" className="absolute bottom-5 left-1/2 grid h-12 w-[30px] -translate-x-1/2 justify-items-center rounded-[20px] pt-2 ring-2 ring-linha-forte ring-inset max-lg:hidden">
        <span aria-hidden="true" className="h-[9px] w-1 rounded bg-ambar motion-safe:animate-[rolar_1.8s_cubic-bezier(.22,1,.36,1)_infinite]" />
      </a>
    </section>
  );
}
