import Cabecalho from '@/components/Cabecalho';
import Hero from '@/components/Hero';
import Servicos from '@/components/Servicos';
import MotorScroll from '@/components/MotorScroll';
import Rastreamento from '@/components/Rastreamento';
import ProvaSocial from '@/components/ProvaSocial';
import Sobre from '@/components/Sobre';
import Agendamento from '@/components/Agendamento';
import Rodape from '@/components/Rodape';
import { ZapFlutuante } from '@/components/Zap';
import { AgendaProvider } from '@/components/AgendaContexto';

// Página única: cada seção é um componente. Os interativos são "client components".
export default function Inicio() {
  return (
    <AgendaProvider>
      <a href="#conteudo" className="fixed top-[-60px] left-3 z-[100] rounded-xl bg-ambar px-4 py-2.5 font-bold text-preto focus:top-3">Pular para o conteúdo</a>
      <Cabecalho />
      <main id="conteudo" tabIndex={-1} className="outline-none">
        <Hero />
        <MotorScroll />
        <Servicos />
        <ProvaSocial />
        <Rastreamento />
        <Sobre />
        <Agendamento />
      </main>
      <Rodape />
      <ZapFlutuante />
    </AgendaProvider>
  );
}
