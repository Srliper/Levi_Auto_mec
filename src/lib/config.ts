// Configuração pública compartilhada com o app da oficina: public/config.js (window.VAZ_CONFIG).
// Lida só no navegador, para trocar a nuvem ou o código da oficina sem refazer o build.
export interface VazConfig {
  appUrl?: string;
  nuvemUrl?: string;
  nuvemChave?: string;
  pedidoOficina?: string;
  desenvolvedor?: string;
  contatoDev?: string;
  dominio?: string;
}

declare global {
  interface Window { VAZ_CONFIG?: VazConfig }
}

export function lerConfig(): Required<Pick<VazConfig, 'nuvemUrl' | 'nuvemChave' | 'pedidoOficina'>> & { appUrl: string } {
  const c = (typeof window !== 'undefined' && window.VAZ_CONFIG) || {};
  const appUrl = (c.appUrl || '/app/').replace(/\/?$/, '/');
  return { nuvemUrl: (c.nuvemUrl || '').replace(/\/+$/, ''), nuvemChave: c.nuvemChave || '', pedidoOficina: c.pedidoOficina || '', appUrl };
}

export const ehUUID = (v: string) => /^[0-9a-f-]{36}$/i.test(v);
