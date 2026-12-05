'use client';
import { useEffect, useState } from 'react';
import { MapPin, Phone, Wrench } from 'lucide-react';
import { SITE } from '@/data/site';
import { lerConfig } from '@/lib/config';
import { telHref } from '@/lib/util';
import { IconeZap, REDES, ZapLink } from './Zap';

export default function Rodape() {
  const [app, setApp] = useState('/app/');
  useEffect(() => setApp(lerConfig().appUrl), []);
  const redes = Object.entries(SITE.redes).filter(([, url]) => url);
  const link = 'inline-flex min-h-11 items-center gap-2 text-texto-2 no-underline transition-colors hover:text-ambar';
  const titulo = 'mb-3 text-sm font-bold tracking-[.18em] text-white uppercase';

  return (
    <footer id="contato" className="relative border-t border-linha bg-grafite-2 px-4 pt-16 pb-28">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-ambar to-transparent opacity-70" />
      {/* Faixa de chamada, como o "We keep you moving" do modelo */}
      <div className="mx-auto mb-14 flex max-w-[1200px] flex-wrap items-center justify-between gap-6 rounded-3xl bg-[radial-gradient(70%_120%_at_100%_50%,rgb(255_107_0/.25),transparent_60%),linear-gradient(120deg,#12151b,#0c0f14)] p-7 ring-1 ring-linha ring-inset md:p-10">
        <p className="font-titulo text-[clamp(1.8rem,5vw,3.2rem)] leading-none font-extrabold uppercase italic">
          A gente mantém <span className="text-ambar">você rodando.</span>
        </p>
        <a href="#agendar" className="btn btn-primario btn-lg">Agendar serviço</a>
      </div>

      <div className="mx-auto grid max-w-[1200px] gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <img src="/img/logo-levi.png" alt={SITE.nome} loading="lazy" width={801} height={574} className="h-auto w-56" />
          <p className="mt-4 max-w-[36ch] text-texto-2">{SITE.slogan}</p>
          {redes.length > 0 && (
            <div className="mt-4 flex gap-2">
              {redes.map(([k, url]) => (
                <a key={k} href={url} target="_blank" rel="noopener" aria-label={REDES[k]?.nome ?? k}
                  className="grid size-11 place-items-center rounded-xl bg-white/5 text-texto-2 ring-1 ring-linha transition-colors ring-inset hover:text-ambar">
                  <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true"><path d={REDES[k]?.d} /></svg>
                </a>
              ))}
            </div>
          )}
        </div>
        <div>
          <h3 className={titulo}>Contato</h3>
          <a id="tel" href={telHref(SITE.telefone)} className="font-num text-2xl font-black text-ambar no-underline">{SITE.telefone}</a>
          <ul className="mt-2">
            <li><ZapLink texto="Olá! Vim pelo site e quero um orçamento." className={link}><IconeZap className="size-5 text-zap" /> WhatsApp</ZapLink></li>
            <li><a href={telHref(SITE.telefone)} className={link}><Phone className="size-5" aria-hidden="true" /> Ligar agora</a></li>
            <li><ZapLink numero={SITE.telefone2} texto="Olá! Vim pelo site e quero um orçamento." className={link}><IconeZap className="size-5 text-zap" /> WhatsApp 2: {SITE.telefone2}</ZapLink></li>
            <li><a href={SITE.google.ficha} target="_blank" rel="noopener" className={`${link} items-start py-2`}><MapPin className="mt-0.5 size-5 shrink-0" aria-hidden="true" /> <span>{SITE.endereco}</span></a></li>
          </ul>
        </div>
        <nav aria-label="Rodapé">
          <h3 className={titulo}>Links rápidos</h3>
          <ul>
            <li><a className={link} href="#servicos">Serviços</a></li>
            <li><a className={link} href="#rastrear">Acompanhar meu carro</a></li>
            <li><a className={link} href="#agendar">Agendar</a></li>
            <li><a className={link} href={app + 'privacidade/'}>Privacidade</a></li>
            <li><a id="abrirApp" className={link} href={app + '?app=1'}><Wrench className="size-4" aria-hidden="true" /> Sou da oficina: abrir o app</a></li>
          </ul>
        </nav>
      </div>
      <p className="mx-auto mt-12 max-w-[1200px] border-t border-linha pt-6 text-sm text-texto-3" suppressHydrationWarning>
        © {new Date().getFullYear()} {SITE.nome} · São Miguel Arcanjo - SP
      </p>
    </footer>
  );
}
