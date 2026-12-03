'use client';
import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Cog, Phone } from 'lucide-react';
import { SITE } from '@/data/site';
import { telHref } from '@/lib/util';

const LINKS = [
  ['inicio', 'Início'], ['motor', 'Tecnologia'], ['servicos', 'Serviços'], ['rastrear', 'Rastrear'],
  ['sobre', 'Sobre'], ['agendar', 'Agendar'], ['contato', 'Contato']
] as const;

export default function Cabecalho() {
  const [solido, setSolido] = useState(false);
  const [aberto, setAberto] = useState(false);
  const [ativo, setAtivo] = useState('inicio');
  const botao = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLElement>(null);

  // Fundo de vidro depois de rolar um pouco
  useEffect(() => {
    const f = () => setSolido(window.scrollY > 24);
    f();
    addEventListener('scroll', f, { passive: true });
    return () => removeEventListener('scroll', f);
  }, []);

  // Marca no menu a seção que está no meio da tela
  useEffect(() => {
    const obs = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setAtivo(e.target.id)), { rootMargin: '-45% 0px -50% 0px' });
    LINKS.forEach(([id]) => { const el = document.getElementById(id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, []);

  // Esc fecha o menu e devolve o foco ao botão; ao abrir, o foco vai para o primeiro link
  useEffect(() => {
    if (!aberto) return;
    menu.current?.querySelector('a')?.focus();
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') { setAberto(false); botao.current?.focus(); } };
    addEventListener('keydown', tecla);
    return () => removeEventListener('keydown', tecla);
  }, [aberto]);

  const barra = 'block h-0.5 w-[22px] rounded-full bg-white';
  return (
    <header className={`fixed inset-x-0 top-0 z-50 h-[68px] transition-[background-color,box-shadow,backdrop-filter] duration-300 ${solido || aberto ? 'bg-preto/75 shadow-[0_1px_0_var(--color-linha)] backdrop-blur-xl backdrop-saturate-150' : ''}`}>
      <div className="mx-auto flex h-full max-w-[1200px] items-center gap-4 px-4">
        <a href="#inicio" className="group mr-auto flex items-center gap-2.5 no-underline" aria-label={`${SITE.nome}, voltar ao início`}>
          <span className="relative grid size-10 place-items-center" aria-hidden="true">
            <Cog className="absolute inset-0 size-10 text-ambar/35 motion-safe:animate-girar group-hover:[animation-duration:2.5s]" strokeWidth={1.6} />
            <img src="/img/icone.svg" alt="" width={32} height={32} className="relative size-8" />
          </span>
          <span className="flex flex-col font-num text-xl leading-none font-black tracking-[.12em]">
            LEVI<small className="font-sans text-[.58rem] leading-relaxed font-semibold tracking-[.28em] text-ambar uppercase">Auto Mecânica</small>
          </span>
        </a>

        <nav id="menu" ref={menu} aria-label="Principal" data-aberto={aberto}
          className="max-lg:invisible max-lg:fixed max-lg:inset-x-0 max-lg:top-[68px] max-lg:border-b max-lg:border-linha max-lg:bg-preto/95 max-lg:px-4 max-lg:pt-3 max-lg:pb-6 max-lg:backdrop-blur-xl max-lg:transition-[clip-path,visibility] max-lg:duration-500 max-lg:[clip-path:inset(0_0_100%_0)] data-[aberto=true]:max-lg:visible data-[aberto=true]:max-lg:[clip-path:inset(0)]">
          <ul className="flex gap-1 max-lg:flex-col">
            {LINKS.map(([id, nome], i) => (
              <li key={id} style={{ transitionDelay: aberto ? `${i * 40}ms` : '0ms' }}
                className={`transition-[opacity,transform] duration-500 ${aberto ? 'max-lg:translate-y-0 max-lg:opacity-100' : 'max-lg:-translate-y-2 max-lg:opacity-0'}`}>
                <a href={`#${id}`} onClick={() => setAberto(false)} aria-current={ativo === id ? 'true' : undefined}
                  className={`relative block rounded-[10px] px-3 py-2.5 text-[.92rem] font-semibold no-underline transition-colors max-lg:rounded-none max-lg:border-b max-lg:border-linha max-lg:px-2 max-lg:py-3.5 max-lg:text-lg ${ativo === id ? 'text-white' : 'text-texto-2 hover:text-white'}`}>
                  {nome}
                  <span aria-hidden="true" className={`absolute inset-x-3 bottom-1 h-0.5 origin-left rounded-full bg-ambar transition-transform duration-300 max-lg:hidden ${ativo === id ? 'scale-x-100' : 'scale-x-0'}`} />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <a href={telHref(SITE.telefone)} aria-label={`Ligar para a oficina: ${SITE.telefone}`}
            className="inline-flex min-h-11 items-center gap-2 rounded-full px-3.5 text-[.9rem] font-bold text-ambar no-underline ring-[1.5px] ring-ambar/40 transition-colors ring-inset hover:bg-ambar hover:text-preto">
            <Phone className="size-[18px]" aria-hidden="true" /><span className="hidden md:inline">{SITE.telefone}</span>
          </a>
          {/* Hambúrguer que vira X */}
          <button ref={botao} id="abrirMenu" type="button" onClick={() => setAberto((a) => !a)}
            aria-expanded={aberto} aria-controls="menu" aria-label={aberto ? 'Fechar menu' : 'Abrir menu'}
            className="grid size-[46px] cursor-pointer place-content-center gap-[5px] rounded-xl bg-white/5 lg:hidden">
            <motion.span className={barra} animate={aberto ? { y: 7, rotate: 45 } : { y: 0, rotate: 0 }} />
            <motion.span className={barra} animate={aberto ? { opacity: 0, scaleX: 0.2 } : { opacity: 1, scaleX: 1 }} />
            <motion.span className={barra} animate={aberto ? { y: -7, rotate: -45 } : { y: 0, rotate: 0 }} />
          </button>
        </div>
      </div>
    </header>
  );
}
