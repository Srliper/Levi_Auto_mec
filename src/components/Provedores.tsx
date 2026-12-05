'use client';
import { MotionConfig } from 'motion/react';

// Todas as animações do Motion respeitam o "reduzir movimento" do sistema
export default function Provedores({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
