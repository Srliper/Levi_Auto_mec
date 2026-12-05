'use client';
import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { SITE } from '@/data/site';
import { useAgenda } from './AgendaContexto';
import MotorSvg from './MotorSvg';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const ETAPAS = [
  ['Bloco do motor', 'A base de tudo. Conferimos vazamentos e a temperatura de trabalho.'],
  ['Virabrequim', 'Transforma a explosão em giro. Ruído aqui pede atenção rápida.'],
  ['Pistões e bielas', 'Compressão boa é motor forte e econômico.'],
  ['Cárter e óleo', 'Óleo certo, na medida certa, no tempo certo.'],
  ['Junta do cabeçote', 'Água no óleo ou fumaça branca? Diagnóstico na hora.'],
  ['Cabeçote e válvulas', 'Regulagem fina para o motor respirar bem.'],
  ['Comando de válvulas', 'O maestro do motor, em sincronia com o virabrequim.'],
  ['Correia dentada', 'Trocar no prazo evita um prejuízo bem maior.'],
  ['Ignição e tampa', 'Bobinas e velas em ordem: partida fácil, sem falhas.'],
  ['Admissão, alternador e filtro', 'Motor montado, revisado e pronto para rodar.']
] as const;
const N = ETAPAS.length;

/* O motor se monta conforme a rolagem (GSAP ScrollTrigger com scrub).
   - Sem fotos (SITE.motor.frames = 0): anima as 10 peças do SVG.
   - Com fotos: desenha a sequência de quadros num canvas.
   - Movimento reduzido: seção normal, motor já montado e todas as etapas listadas. */
export default function MotorScroll() {
  const { agendar } = useAgenda();
  const reduz = useReducedMotion();
  const secao = useRef<HTMLElement>(null);
  const barra = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [etapa, setEtapa] = useState(0);
  const [montado, setMontado] = useState(false);
  const frames = SITE.motor.frames;
  const estatico = !!reduz;
  // Vídeo em quadros só onde vale a pena: tela grande (ou celular liberado em site.ts) e sem economia de dados.
  // Começa sempre no motor desenhado (igual ao HTML gerado no build) e troca depois de abrir a página.
  const [video, setVideo] = useState(false);
  useEffect(() => {
    if (frames <= 0) return;
    const rede = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const lenta = !!rede?.saveData || /(^|-)2g|3g/.test(rede?.effectiveType || '');
    const mq = matchMedia('(min-width: 1024px)');
    const decidir = () => setVideo(!lenta && (SITE.motor.celular || mq.matches));
    decidir(); mq.addEventListener('change', decidir);
    return () => mq.removeEventListener('change', decidir);
  }, [frames]);

  const progresso = (p: number) => {
    barra.current?.style.setProperty('transform', `scaleX(${p.toFixed(4)})`);
    setMontado(p > 0.97);
  };

  useGSAP(() => {
    if (estatico || video) return;
    const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out', duration: 1 } });
    const inicio: number[] = [];
    const passo = (fn: () => void) => { inicio.push(tl.duration()); fn(); };

    passo(() => tl.from('#p-bloco', { opacity: 0, scale: 0.82, y: 60, transformOrigin: '50% 50%', ease: 'expo.out' }));
    passo(() => tl.from('#p-vira', { x: -560, opacity: 0, rotation: -6, transformOrigin: '50% 50%' }));
    passo(() => tl.from('#p-pistoes .pistao', { y: -460, opacity: 0, stagger: 0.14, duration: 0.75, ease: 'back.out(1.4)' }));
    passo(() => tl.from('#p-carter', { y: 240, opacity: 0, ease: 'back.out(1.2)' }));
    passo(() => tl.from('#p-junta', { y: -300, opacity: 0, scaleX: 1.25, transformOrigin: '50% 50%' }));
    passo(() => tl.from('#p-cabecote', { y: -380, opacity: 0, ease: 'expo.out' }));
    passo(() => tl.from('#p-comando', { x: 680, opacity: 0, rotation: 4, transformOrigin: '50% 50%' }));
    passo(() => tl.from('#p-correia', { x: -420, opacity: 0, rotation: -25, svgOrigin: '160 310' }));
    passo(() => tl
      .from('#p-tampa', { y: -420, opacity: 0, rotation: 5, transformOrigin: '50% 50%', ease: 'back.out(1.1)' })
      .from('#p-tampa .m-bobinas > g', { y: -120, opacity: 0, stagger: 0.08, duration: 0.5 }, '-=0.35'));
    passo(() => tl
      .from('#p-final .m-coletor', { x: 340, opacity: 0 })
      .from('#p-final .m-alternador', { x: -300, opacity: 0, rotation: -240, svgOrigin: '78 322' }, '<')
      .from('#p-final .m-filtro', { x: 260, y: 80, opacity: 0, rotation: 120, transformOrigin: '50% 50%' }, '<'));
    // Fecho: chão e aura acendem e uma pausa no fim para o motor "ligar"
    gsap.set('.m-chao', { opacity: 0.35 });
    tl.to('.m-chao', { opacity: 1, scaleX: 1.08, transformOrigin: '50% 50%', duration: 0.8 })
      .to('.m-aura', { opacity: 0.12, duration: 0.8 }, '<')
      .to({}, { duration: 0.8 });

    const total = tl.duration();
    ScrollTrigger.create({
      trigger: secao.current, start: 'top top', end: 'bottom bottom', scrub: 1, animation: tl,
      onUpdate: (st) => {
        progresso(st.progress);
        const t = st.progress * total;
        let i = 0;
        while (i + 1 < inicio.length && t >= inicio[i + 1]! - 0.15) i++;
        setEtapa(i);
      }
    });
    // Fontes carregadas mudam alturas: recalcula as posições
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }, { scope: secao, dependencies: [estatico, video], revertOnUpdate: true });

  // Modo fotos: sequência de quadros num canvas, desenhados "contain" e centralizados
  useEffect(() => {
    if (estatico || !video || !canvas.current || !secao.current) return;
    const cv = canvas.current, ctx = cv.getContext('2d');
    if (!ctx) return;
    const imgs: HTMLImageElement[] = [];
    let atual = 0;
    const desenhar = (i: number) => {
      atual = i;
      const im = imgs[i];
      if (!im?.complete || !im.naturalWidth) return;
      const k = Math.min(cv.width / im.naturalWidth, cv.height / im.naturalHeight);
      const w = im.naturalWidth * k, h = im.naturalHeight * k;
      const x = (cv.width - w) / 2, y = (cv.height - h) / 2;
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.drawImage(im, x, y, w, h);
      // Bordas do quadro esfumadas: o fundo preto do vídeo some no fundo da seção
      const g = ctx.createRadialGradient(cv.width / 2, cv.height / 2, Math.min(w, h) * 0.36, cv.width / 2, cv.height / 2, Math.max(w, h) * 0.56);
      g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalCompositeOperation = 'destination-in';
      ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    };
    for (let i = 1; i <= frames; i++) {
      const im = new Image();
      im.decoding = 'async';
      im.src = SITE.motor.pasta + SITE.motor.prefixo + String(i).padStart(3, '0') + SITE.motor.extensao;
      if (i === 1) im.onload = () => desenhar(0);
      imgs.push(im);
    }
    const ajustar = () => {
      const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
      cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
      desenhar(atual);
    };
    addEventListener('resize', ajustar);
    ajustar();
    const st = ScrollTrigger.create({
      trigger: secao.current, start: 'top top', end: 'bottom bottom', scrub: 1,
      onUpdate: (s) => {
        progresso(s.progress);
        // O vídeo anda nos primeiros 88% da rolagem; no resto o motor fica montado (pausa no fim)
        const v = Math.min(1, s.progress / 0.88), seg = v * SITE.motor.duracao;
        let e = 0;
        while (e + 1 < N && seg >= (SITE.motor.marcas[e + 1] ?? Infinity)) e++;
        setEtapa(e);
        const q = Math.round(v * (frames - 1));
        if (q !== atual) requestAnimationFrame(() => desenhar(q));
      }
    });
    return () => { removeEventListener('resize', ajustar); st.kill(); };
  }, [estatico, video, frames]);

  const classes = ['motor', estatico && 'estatico', (estatico || montado) && 'montado'].filter(Boolean).join(' ');
  return (
    <section ref={secao} id="motor" aria-labelledby="motorTitulo" className={classes}>
      <div className="motor__palco mx-auto flex max-w-[1200px] flex-col justify-center gap-4 overflow-hidden px-4 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-10">
        <div className="motor__txt order-2 lg:order-1">
          <p className="sobretitulo">Precisão em cada peça</p>
          <h2 id="motorTitulo" className="mt-2 text-[clamp(1.6rem,4.6vw,3rem)] font-bold">Conhecemos seu motor <span className="texto-ambar">por dentro</span></h2>
          <p className="motor__contagem mt-3 mb-2 font-num text-[clamp(1.6rem,4vw,2.6rem)] font-black text-ambar lg:mt-6" aria-hidden="true">
            <span id="motorNum">{String(etapa + 1).padStart(2, '0')}</span><small className="text-[.5em] text-texto-3">/{N}</small>
          </p>
          <ol id="motorEtapas" className="motor__etapas">
            {ETAPAS.map(([t, d], i) => (
              <li key={t} data-etapa={i} className={i === etapa ? 'ativa' : undefined}>
                <b className="block font-titulo text-lg text-ambar-claro lg:text-xl">{t}</b>
                <span className="text-[.95rem] text-texto-2 lg:text-base">{d}</span>
              </li>
            ))}
          </ol>
          <div className="motor__barra mt-4 h-1 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
            <span ref={barra} id="motorBarra" style={{ transform: "scaleX(0)" }} className="block h-full origin-left bg-linear-to-r from-laranja to-ambar-claro" />
          </div>
          <button type="button" className="btn btn-primario mt-6 max-lg:hidden" onClick={() => agendar('Revisão Completa')}>
            Agendar revisão do motor <ArrowRight aria-hidden="true" />
          </button>
          {estatico && (
            <button type="button" className="btn btn-primario mt-6 lg:hidden" onClick={() => agendar('Revisão Completa')}>
              Agendar revisão do motor <ArrowRight aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="motor__visual relative order-1 grid h-[42svh] place-items-center lg:order-2 lg:h-[72svh]" aria-hidden="true">
          {video && !estatico && <canvas ref={canvas} className="motor__video size-full" />}
          <MotorSvg oculto={video && !estatico} />
          <p className="motor__pronto absolute bottom-0 left-1/2 inline-flex items-center gap-2 rounded-full bg-verde/10 px-4 py-2 text-sm font-bold whitespace-nowrap text-verde ring-1 ring-verde/40 ring-inset">
            <CheckCircle2 className="size-4" /> Motor montado · revisado · pronto
          </p>
        </div>
      </div>
    </section>
  );
}
