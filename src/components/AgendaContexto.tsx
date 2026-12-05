'use client';
import { createContext, useCallback, useContext, useState } from 'react';

// Qualquer botão "Agendar" do site escolhe o serviço no formulário e leva até ele
interface Agenda { pedido: { servico: string; n: number } | null; agendar: (servico?: string) => void }
const Ctx = createContext<Agenda>({ pedido: null, agendar: () => {} });

export function AgendaProvider({ children }: { children: React.ReactNode }) {
  const [pedido, setPedido] = useState<Agenda['pedido']>(null);
  const agendar = useCallback((servico = '') => {
    setPedido((p) => ({ servico, n: (p?.n ?? 0) + 1 }));
    const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('agendar')?.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'start' });
  }, []);
  return <Ctx.Provider value={{ pedido, agendar }}>{children}</Ctx.Provider>;
}
export const useAgenda = () => useContext(Ctx);
