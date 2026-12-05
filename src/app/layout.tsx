import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import Provedores from '@/components/Provedores';
import '@fontsource-variable/inter';
import '@fontsource/saira-condensed/700.css';
import '@fontsource/saira-condensed/800.css';
import '@fontsource/orbitron/800.css';
import '@fontsource/orbitron/900.css';
import './globals.css';

export const metadata: Metadata = {
  title: 'Auto Mecânica Levi · São Miguel Arcanjo',
  description: 'Mecânica de confiança em São Miguel Arcanjo-SP: troca de óleo, freios, suspensão, alinhamento, diagnóstico eletrônico, ar-condicionado e revisão. Agende online e acompanhe seu carro em tempo real.',
  icons: { icon: '/img/icone-levi.png', apple: '/img/icone-levi.png' },
  openGraph: {
    title: 'Auto Mecânica Levi',
    description: 'Agende online e acompanhe seu carro em tempo real. Vila Rica · São Miguel Arcanjo-SP.',
    images: ['/img/hero.jpg'],
    locale: 'pt_BR',
    type: 'website'
  }
};

export const viewport: Viewport = { themeColor: '#0a0a0a', colorScheme: 'dark', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        {/* Configuração pública compartilhada com o app da oficina (nuvem e código de pedidos) */}
        <Script src="/config.js" strategy="beforeInteractive" />
                <Provedores>{children}</Provedores>
      </body>
    </html>
  );
}
