'use client';
import { motion, type HTMLMotionProps } from 'motion/react';

// Entrada suave ao rolar (fade + subir). Com "reduzir movimento", o MotionConfig desliga o deslocamento.
export default function Revelar({ atraso = 0, children, ...resto }: { atraso?: number } & HTMLMotionProps<'div'>) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: atraso }}
      {...resto}
    >
      {children}
    </motion.div>
  );
}
