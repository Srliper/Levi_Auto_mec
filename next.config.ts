import type { NextConfig } from 'next';

// Exportação estática: o build gera a pasta out/ com HTML pronto (rápido e barato de hospedar).
// O app da oficina (public/app) e a versão de teste (public/teste) são copiados como estão.
const config: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false
};

export default config;
