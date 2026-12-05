import { lerConfig } from './config';

// Etapas do conserto, na mesma ordem do status do app da oficina
export const ETAPAS = [
  { k: 'orcamento', titulo: 'Recepção e diagnóstico', texto: 'Carro recebido. O mecânico avalia e monta o orçamento.' },
  { k: 'aprovado', titulo: 'Orçamento aprovado', texto: 'Serviço autorizado. Peças separadas e carro na fila.' },
  { k: 'andamento', titulo: 'Em manutenção', texto: 'Mãos à obra: o mecânico está no seu carro.' },
  { k: 'pronto', titulo: 'Pronto para retirar', texto: 'Serviço concluído e testado. Pode vir buscar!' },
  { k: 'entregue', titulo: 'Entregue', texto: 'Carro entregue. Obrigado pela confiança!' }
] as const;
export type StatusOS = (typeof ETAPAS)[number]['k'];

export interface Rastreio {
  num?: string | number;
  veiculo?: string;
  placa?: string;
  status: StatusOS;
  peca?: { desc: string; previsao?: string } | null;
  tel?: string;
  pix?: { cc: string; valor?: string } | null;
  atualizado?: string;
  demo?: boolean;
}

// Aceita o link inteiro (…/acompanhar/?t=XXXX) ou só o código
export function extrairToken(texto: string): string {
  const t = String(texto || '').trim();
  const m = t.match(/[?&]t=([A-Za-z0-9_-]{24,64})/);
  if (m?.[1]) return m[1];
  return /^[A-Za-z0-9_-]{24,64}$/.test(t) ? t : '';
}

export class ErroRastreio extends Error {}

// Consulta a nuvem (função pública rastreio_ver: só devolve o carro do link, nada mais)
export async function buscarRastreio(token: string, sinal?: AbortSignal): Promise<Rastreio | null> {
  const { nuvemUrl, nuvemChave } = lerConfig();
  if (!nuvemUrl || !nuvemChave) throw new ErroRastreio('O acompanhamento online ainda não está ligado. Fale com a oficina pelo WhatsApp.');
  const r = await fetch(nuvemUrl + '/rest/v1/rpc/rastreio_ver', {
    method: 'POST', signal: sinal,
    headers: { apikey: nuvemChave, 'Content-Type': 'application/json' },
    body: JSON.stringify({ t: token })
  });
  if (!r.ok) throw new ErroRastreio('Não foi possível consultar agora. Verifique a internet e tente de novo.');
  const lista = (await r.json()) as Array<{ dados?: Partial<Rastreio> & { status?: string }; oficina_tel?: string; atualizado_em: string }>;
  const reg = lista[0];
  if (!reg) return null;
  const d = reg.dados || {};
  const status = (ETAPAS.some((e) => e.k === d.status) ? d.status : 'orcamento') as StatusOS;
  return {
    num: d.num, veiculo: d.veiculo, placa: d.placa, status, peca: d.peca ?? null, tel: reg.oficina_tel,
    pix: status === 'pronto' && d.pix && /^000201/.test(d.pix.cc || '') ? d.pix : null,
    atualizado: new Date(reg.atualizado_em).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
  };
}
