'use client';
import { useEffect, useRef } from 'react';
import { animate, motion, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { ArrowRight, Car, Star } from 'lucide-react';
import { SITE } from '@/data/site';

// Número que sobe de 0 até o valor quando aparece na tela
function Contador({ alvo, casas = 0, id }: { alvo: number; casas?: number; id: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const visto = useInView(ref, { once: true, amount: 0.6 });
  const reduz = useReducedMotion();
  const fmt = (v: number) => v.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
  useEffect(() => {
    if (!visto || !ref.current) return;
    if (reduz) { ref.current.textContent = fmt(alvo); return; }
    const c = animate(0, alvo, { duration: 1.8, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => { if (ref.current) ref.current.textContent = fmt(v); } });
    return () => c.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visto, alvo, reduz]);
  return <span ref={ref} id={id} className="tabular-nums">{fmt(alvo)}</span>;
}

// Carro esportivo em linhas âmbar: desenha-se sozinho, rodas girando e uma faixa de "scanner"
function CarroLinhas() {
  const desenho = (atraso: number) => ({
    initial: { pathLength: 0, opacity: 0 },
    animate: { pathLength: 1, opacity: 1 },
    transition: { pathLength: { duration: 2.4, ease: [0.22, 1, 0.36, 1] as const, delay: atraso }, opacity: { duration: 0.2, delay: atraso } }
  });
  return (
    <svg viewBox="0 0 900 300" className="h-auto w-full" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="gLinha" x1="0" x2="1"><stop offset="0" stopColor="#ff4d1a" /><stop offset=".5" stopColor="#ff7a1a" /><stop offset="1" stopColor="#22e4ff" /></linearGradient>
        <linearGradient id="gScan" x1="0" x2="1"><stop offset="0" stopColor="#ff7a1a" stopOpacity="0" /><stop offset=".5" stopColor="#ff7a1a" stopOpacity=".5" /><stop offset="1" stopColor="#ff7a1a" stopOpacity="0" /></linearGradient>
        <filter id="gGlow" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation="3.2" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>
      <g filter="url(#gGlow)" fill="none" stroke="url(#gLinha)" strokeLinecap="round" strokeLinejoin="round">
        <motion.path {...desenho(0.2)} strokeWidth={3} d="M60 200C60 170 90 160 140 155L260 140C300 105 360 78 450 74C540 72 600 90 660 130L760 148C820 158 850 172 852 196V214C852 222 846 226 838 226H790A60 60 0 0 0 672 226H330A60 60 0 0 0 212 226H80C68 226 60 218 60 208Z" />
        <motion.path {...desenho(0.8)} strokeWidth={2} d="M300 146C340 112 390 94 450 92H470L480 146ZM500 92C560 94 600 108 636 136L500 146Z" />
        <motion.path {...desenho(1.2)} strokeWidth={1.6} d="M480 146L486 222M262 150L842 182M798 160L842 170M70 176L112 172" />
        <motion.circle {...desenho(1.0)} cx={271} cy={226} r={46} strokeWidth={3} />
        <motion.circle {...desenho(1.0)} cx={731} cy={226} r={46} strokeWidth={3} />
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.2, duration: 0.8 }}>
          <circle className="roda-gira" cx={271} cy={226} r={28} strokeWidth={1.6} strokeDasharray="6 7" />
          <circle className="roda-gira" cx={731} cy={226} r={28} strokeWidth={1.6} strokeDasharray="6 7" />
        </motion.g>
      </g>
      <rect className="hero-scan" x={0} y={60} width={90} height={190} fill="url(#gScan)" />
      <path d="M40 274H860" stroke="#ff7a1a" strokeOpacity=".25" strokeDasharray="2 10" />
    </svg>
  );
}

export default function Hero() {
  const secao = useRef<HTMLElement>(null);
  const reduz = useReducedMotion();
  // Parallax: rolagem + posição do mouse movem as camadas do fundo em velocidades diferentes
  const { scrollY } = useScroll();
  const mx = useMotionValue(0), my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 60, damping: 20 }), smy = useSpring(my, { stiffness: 60, damping: 20 });
  const carroY = useTransform(scrollY, [0, 900], [0, -110]);
  const brilhoY = useTransform(scrollY, [0, 900], [0, 220]);
  const carroX = useTransform(smx, (v) => v * -24);
  const brilhoX = useTransform(smx, (v) => v * 40);
  const carroMy = useTransform(smy, (v) => v * -14);

  const nota = parseFloat(SITE.google.nota.replace(',', '.'));
  return (
    <section ref={secao} id="inicio" aria-labelledby="heroTitulo"
      onPointerMove={(e) => { if (reduz) return; mx.set(e.clientX / innerWidth - 0.5); my.set(e.clientY / innerHeight - 0.5); }}
      className="relative flex min-h-svh items-center overflow-hidden bg-[radial-gradient(120%_80%_at_75%_30%,#2a1205_0%,#07090d_55%),radial-gradient(60%_50%_at_0%_100%,rgb(34_228_255/.10),transparent_70%)] px-4 pt-[100px] pb-24">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="hero-grade absolute inset-0 opacity-50" />
        <motion.div style={reduz ? undefined : { y: brilhoY, x: brilhoX }} className="absolute -top-[15vmax] -right-[20vmax] size-[70vmax] rounded-full bg-[radial-gradient(circle,rgb(245_166_35/.22),transparent_60%)]" />
        <motion.div style={reduz ? undefined : { y: carroY, x: carroX, translateY: carroMy }}
          className="absolute bottom-[6vh] -right-[30vw] w-[min(1100px,150vw)] opacity-55 md:-right-[14vw] md:bottom-[8vh] md:opacity-75 xl:-right-[4vw]">
          <CarroLinhas />
        </motion.div>
      </div>

      <div className="relative mx-auto w-full max-w-[1200px]">
        <motion.div initial="oculto" animate="visivel" variants={{ visivel: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } } }}>
          {[
            <p key="a" className="sobretitulo">{SITE.nome} · São Miguel Arcanjo-SP</p>,
            <h1 key="b" id="heroTitulo" className="my-[18px] text-[clamp(2.6rem,10vw,6.2rem)]">
              <span className="block">Seu carro em boas mãos.</span>
              <span className="block text-ambar [text-shadow:0_0_40px_rgb(255_122_26/.35)]">Nossa especialidade.</span>
            </h1>,
            <p key="c" className="max-w-[54ch] text-[clamp(1rem,2.6vw,1.18rem)] text-texto-2">
              Diagnóstico com scanner, orçamento detalhado no seu WhatsApp e acompanhamento do conserto em tempo real, direto do celular.
            </p>,
            <div key="d" className="mt-8 flex flex-wrap gap-3">
              <a href="#agendar" className="btn btn-primario btn-lg max-md:flex-1 max-md:basis-56">Agendar serviço <ArrowRight aria-hidden="true" /></a>
              <a href="#rastrear" className="btn btn-ghost btn-lg max-md:flex-1 max-md:basis-56"><Car aria-hidden="true" /> Acompanhar meu carro</a>
            </div>,
            <ul key="f" className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[.78rem] font-semibold tracking-[.12em] text-texto-2 uppercase">
              {['Atendimento rápido', 'Preço justo', 'Garantia de 90 dias'].map((t) => (
                <li key={t} className="flex items-center gap-2"><span className="size-1.5 rotate-45 bg-ciano shadow-[0_0_8px_var(--color-ciano)]" aria-hidden="true" />{t}</li>
              ))}
            </ul>,
            <dl key="e" className="mt-10 grid max-w-[620px] grid-cols-3 gap-2.5 md:gap-4">
              {[
                { rotulo: 'Nota no Google', el: <><Contador id="numNota" alvo={nota} casas={1} /><Star className="size-[.8em] fill-current" aria-hidden="true" /></> },
                { rotulo: 'Avaliações de clientes', el: <Contador id="numAval" alvo={SITE.google.total} /> },
                { rotulo: 'Especialidades', el: <Contador id="numServ" alvo={SITE.servicos.length} /> }
              ].map((n) => (
                <div key={n.rotulo} className="vidro flex flex-col-reverse rounded-xl p-3.5 md:px-5 md:py-[18px]">
                  <dt className="text-[.76rem] leading-snug text-texto-2">{n.rotulo}</dt>
                  <dd className="flex items-center gap-1.5 font-num text-[clamp(1.5rem,5vw,2.2rem)] leading-tight font-extrabold text-ambar">{n.el}</dd>
                </div>
              ))}
            </dl>
          ].map((filho, i) => (
            <motion.div key={i} variants={{ oculto: { opacity: 0, y: 28 }, visivel: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } } }}>{filho}</motion.div>
          ))}
        </motion.div>
      </div>

      <a href="#servicos" aria-label="Rolar para os serviços" className="absolute bottom-5 left-1/2 grid h-12 w-[30px] -translate-x-1/2 justify-items-center rounded-[20px] pt-2 ring-2 ring-linha-forte ring-inset">
        <span aria-hidden="true" className="h-[9px] w-1 rounded bg-ambar motion-safe:animate-[rolar_1.8s_cubic-bezier(.22,1,.36,1)_infinite]" />
      </a>
    </section>
  );
}
