'use client';
import { useEffect, useState } from 'react';
import { zap, zapCelular } from '@/lib/util';

export function IconeZap({ className = 'size-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.4-.3z" />
    </svg>
  );
}

// Link de WhatsApp: no celular abre o aplicativo, no computador o WhatsApp Web (definido depois de carregar)
export function ZapLink({ texto, numero, className, children, ...resto }: { texto: string; numero?: string; className?: string; children: React.ReactNode } & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  const [href, setHref] = useState(() => zapCelular(texto, numero));
  useEffect(() => setHref(zap(texto, numero)), [texto, numero]);
  return <a href={href} target="_blank" rel="noopener" className={className} {...resto}>{children}</a>;
}

export function ZapFlutuante() {
  return (
    <ZapLink texto="Olá! Vim pelo site e quero um orçamento." aria-label="Chamar no WhatsApp"
      className="fixed right-4 bottom-4 z-40 grid size-[58px] place-items-center rounded-full bg-zap text-white shadow-[0_10px_30px_rgb(0_0_0/.45)] transition-transform duration-300 hover:scale-110 hover:-rotate-6 motion-safe:animate-[pulso-zap_2.4s_infinite]">
      <IconeZap className="size-[30px]" />
    </ZapLink>
  );
}

export const REDES: Record<string, { nome: string; d: string }> = {
  instagram: { nome: 'Instagram', d: 'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm5.5-2a1 1 0 1 0 0 2 1 1 0 0 0 0-2z' },
  facebook: { nome: 'Facebook', d: 'M14 8h3V4h-3a4 4 0 0 0-4 4v2H7v4h3v8h4v-8h3l1-4h-4V8z' },
  tiktok: { nome: 'TikTok', d: 'M16 3c.4 2.3 1.9 3.9 4 4.1v3.4a7.6 7.6 0 0 1-4-1.3V15a6 6 0 1 1-6-6v3.4a2.6 2.6 0 1 0 2.6 2.6V3z' },
  youtube: { nome: 'YouTube', d: 'M22 8.2a3 3 0 0 0-2.1-2.1C18 5.6 12 5.6 12 5.6s-6 0-7.9.5A3 3 0 0 0 2 8.2 31 31 0 0 0 1.6 12 31 31 0 0 0 2 15.8a3 3 0 0 0 2.1 2.1c1.9.5 7.9.5 7.9.5s6 0 7.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .4-3.8 31 31 0 0 0-.4-3.8zM10 15V9l5.2 3z' }
};
