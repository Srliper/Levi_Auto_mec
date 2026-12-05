import { lerConfig, ehUUID } from './config';

export interface NovoPedido {
  nome: string; telefone: string; placa: string | null; veiculo: string | null; problema: string; preferencia: string;
}

// true: foi direto para o app da oficina. false: a nuvem não está ligada (o site manda pelo WhatsApp).
export function pedidoDiretoLigado(): boolean {
  const c = lerConfig();
  return !!(c.nuvemUrl && c.nuvemChave && ehUUID(c.pedidoOficina));
}

export async function enviarPedido(p: NovoPedido): Promise<void> {
  const c = lerConfig();
  const r = await fetch(c.nuvemUrl + '/rest/v1/pedidos', {
    method: 'POST',
    headers: { apikey: c.nuvemChave, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify({ oficina_id: c.pedidoOficina, ...p, problema: p.problema.slice(0, 900), preferencia: p.preferencia.slice(0, 80) })
  });
  if (!r.ok) throw new Error(await r.text());
}
