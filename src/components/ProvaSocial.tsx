'use client';
import { motion } from 'motion/react';
import { ArrowRight, MessageSquareQuote, Star } from 'lucide-react';
import { SITE } from '@/data/site';
import Contador from './Contador';
import Revelar from './Revelar';

const vidro = 'rounded-3xl border border-white/20 bg-white/10 shadow-[0_20px_50px_rgb(0_0_0/.35)] backdrop-blur-md';

function Estrelas({ n = 5, tamanho = 'size-5' }: { n?: number; tamanho?: string }) {
  return (
    <span className="flex gap-0.5 text-ambar" role="img" aria-label={`${n} de 5 estrelas`}>
      {Array.from({ length: n }, (_, k) => (
        <motion.span key={k} initial={{ opacity: 0, scale: 0 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
          transition={{ type: 'spring', stiffness: 400, damping: 14, delay: 0.2 + k * 0.08 }}>
          <Star className={`${tamanho} fill-current drop-shadow-[0_0_8px_rgb(255_107_0/.6)]`} aria-hidden="true" />
        </motion.span>
      ))}
    </span>
  );
}

// Prova social: só números e avaliações reais (nota do Google e depoimentos cadastrados em src/data/site.ts)
export default function ProvaSocial() {
  const nota = parseFloat(SITE.google.nota.replace(',', '.'));
  const dep = SITE.depoimentos.slice(0, 3);
  return (
    <section id="avaliacoes" aria-labelledby="avTitulo" className="relative overflow-hidden px-4 py-24 md:py-28">
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(40%_60%_at_50%_50%,rgb(255_107_0/.12),transparent_70%)]" />
      <div className="relative mx-auto max-w-[1200px]">
        <Revelar className="mb-12 text-center">
          <p className="sobretitulo">Quem já veio, aprova</p>
          <h2 id="avTitulo" className="traco mt-3 text-[clamp(2rem,5.5vw,3.4rem)] [&::after]:mx-auto">O que dizem da Levi</h2>
        </Revelar>

        <div className="grid gap-4 md:grid-cols-[1.3fr_1fr_1fr]">
          <Revelar className={`${vidro} flex flex-col items-center justify-center gap-3 p-8 text-center`}>
            <p className="font-num text-[clamp(3.5rem,10vw,5.5rem)] leading-none font-black text-ambar [text-shadow:0_0_40px_rgb(255_107_0/.5)]">
              <Contador id="numNota" alvo={nota} casas={1} />
            </p>
            <Estrelas tamanho="size-7" />
            <p className="text-texto-2">Nota média no Google</p>
            <a href={SITE.google.ficha} target="_blank" rel="noopener" className="link-seta">Ler as avaliações <ArrowRight aria-hidden="true" /></a>
          </Revelar>
          <Revelar atraso={0.08} className={`${vidro} flex flex-col justify-center p-7`}>
            <p className="font-num text-5xl font-black text-white"><Contador id="numAval" alvo={SITE.google.total} /></p>
            <p className="mt-2 text-texto-2">clientes avaliaram a oficina no Google</p>
          </Revelar>
          <Revelar atraso={0.16} className={`${vidro} flex flex-col justify-center p-7`}>
            <p className="font-num text-5xl font-black text-ciano [text-shadow:0_0_30px_rgb(34_228_255/.45)]"><Contador id="numServ" alvo={SITE.servicos.length} /></p>
            <p className="mt-2 text-texto-2">especialidades, com orçamento grátis</p>
          </Revelar>
        </div>

        {dep.length > 0 && (
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {dep.map((d, i) => (
              <Revelar key={d.nome + i} atraso={i * 0.08}>
                <figure className={`${vidro} h-full p-6`}>
                  <MessageSquareQuote className="mb-3 size-7 text-ambar/70" aria-hidden="true" />
                  <Estrelas n={Math.max(1, Math.min(5, Math.round(d.estrelas || 5)))} tamanho="size-4" />
                  <blockquote className="my-3 text-texto-2">“{d.texto}”</blockquote>
                  <figcaption className="font-bold">{d.nome}{d.cidade && <span className="block text-sm font-normal text-texto-3">{d.cidade}</span>}</figcaption>
                </figure>
              </Revelar>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
