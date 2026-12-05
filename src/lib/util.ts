import { SITE } from '@/data/site';

export const soDig = (t: string | null | undefined) => String(t ?? '').replace(/\D/g, '');

// WhatsApp: aplicativo no celular, WhatsApp Web no computador.
function numeroZap(numero?: string) { const n = soDig(numero || SITE.whatsapp); return n.length && n.length <= 11 ? '55' + n : n; }
// Versão que funciona em qualquer lugar (usada no HTML gerado no build)
export function zapCelular(texto = '', numero?: string): string {
  const t = encodeURIComponent(texto);
  return `https://wa.me/${numeroZap(numero)}${t ? '?text=' + t : ''}`;
}
export function zap(texto = '', numero?: string): string {
  const celular = typeof navigator === 'undefined' || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  if (celular) return zapCelular(texto, numero);
  const t = encodeURIComponent(texto);
  return `https://web.whatsapp.com/send?phone=${numeroZap(numero)}${t ? '&text=' + t : ''}`;
}

export const telHref = (tel: string) => 'tel:+55' + soDig(tel);

export function hojeISO(): string {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}
export const dataBR = (iso: string) => (iso ? iso.split('-').reverse().join('/') : '');

// localStorage com proteção (modo privado, bloqueado etc.)
export function ler<T>(chave: string, padrao: T): T {
  try { const v = localStorage.getItem(chave); return v ? (JSON.parse(v) as T) : padrao; } catch { return padrao; }
}
export function gravar(chave: string, valor: unknown): void {
  try { localStorage.setItem(chave, JSON.stringify(valor)); } catch { /* sem armazenamento */ }
}
// Mesmo prefixo do site anterior: os pedidos já feitos continuam aparecendo
export const CHAVE_LS = 'site-' + SITE.sigla.toLowerCase() + '-';
