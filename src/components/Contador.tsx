'use client';
import { useEffect, useRef } from 'react';
import { animate, useInView, useReducedMotion } from 'motion/react';

// Número que sobe de 0 até o valor quando aparece na tela
export default function Contador({ alvo, casas = 0, id }: { alvo: number; casas?: number; id?: string }) {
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
