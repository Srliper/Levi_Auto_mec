/* Conteúdo do site da Auto Mecânica Levi. Para mudar textos, preços, dicas ou redes sociais, edite só este arquivo.

   PREÇOS: deixe preco: '' para mostrar "Orçamento grátis". Para mostrar preço, escreva por exemplo preco: '120,00'
   (o site mostra "A partir de R$ 120,00"). Só coloque o preço que o dono confirmar.

   DEPOIMENTOS: só avaliações reais, com autorização do cliente. Enquanto a lista estiver vazia, o site mostra a nota do Google. */

export type IconeServico = 'oleo' | 'freio' | 'roda' | 'scanner' | 'ar' | 'revisao';

export interface Servico {
  id: string;
  nome: string;
  texto: string;
  icone: IconeServico;
  preco: string;
  destaque: boolean;
}

export interface Dica { titulo: string; resumo: string; texto: string }
export interface Depoimento { nome: string; cidade?: string; estrelas: number; texto: string }

// Local da oficina no Google Maps (o link que o Levi mandou). Endereço e avaliações apontam para ele.
const FICHA_GOOGLE = 'https://maps.app.goo.gl/4oqgvptNpKwpTDEF6'; // o mesmo link fica em public/config.js (mapa)
const BUSCA_MAPA = 'Auto Mecânica Levi, Av. Viticultores, 258 - Vila Rica, São Miguel Arcanjo - SP, 18230-000';

export const SITE = {
  nome: 'Auto Mecânica Levi',
  curto: 'a Levi',          // como o nome aparece no meio das frases
  sigla: 'LEVI',            // começo do código do pedido (LEVI-XXXX)
  slogan: 'Seu carro em boas mãos, no bairro Vila Rica.',
  telefone: '(15) 99766-0572',
  whatsapp: '5515997660572',
  telefone2: '(15) 99685-2338', // segundo WhatsApp da oficina (do cartão)
  endereco: 'Av. Viticultores, 258 · Vila Rica · São Miguel Arcanjo - SP · 18230-000',
  // Horário da ficha do Google
  horario: ['Segunda a sábado: 9h às 18h', 'Domingo: fechado'],

  google: {
    nota: '4,9',
    total: 21,
    ficha: FICHA_GOOGLE,
    rota: 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(BUSCA_MAPA),
    mapaEmbutido: 'https://maps.google.com/maps?q=' + encodeURIComponent(BUSCA_MAPA) + '&z=16&output=embed'
  },

  redes: {
    instagram: 'https://www.instagram.com/auto_mecanica_levi/',
    facebook: '',
    tiktok: '',
    youtube: ''
  },

  servicos: [
    { id: 'oleo', nome: 'Troca de Óleo e Filtros', texto: 'Óleo certo para o seu motor, filtros novos e conferência dos níveis.', icone: 'oleo', preco: '', destaque: true },
    { id: 'freios', nome: 'Freios e Suspensão', texto: 'Pastilhas, discos, amortecedores e barulhos na roda.', icone: 'freio', preco: '', destaque: true },
    { id: 'alinhamento', nome: 'Alinhamento e Balanceamento', texto: 'Carro puxando para um lado ou volante tremendo.', icone: 'roda', preco: '', destaque: true },
    { id: 'diagnostico', nome: 'Diagnóstico Eletrônico', texto: 'Luz da injeção acesa? Leitura com scanner e explicação do defeito.', icone: 'scanner', preco: '', destaque: false },
    { id: 'ar', nome: 'Ar-Condicionado Automotivo', texto: 'Ar fraco ou com cheiro: limpeza, carga de gás e filtro de cabine.', icone: 'ar', preco: '', destaque: false },
    { id: 'revisao', nome: 'Revisão Completa', texto: 'Revisão preventiva com lista do que foi conferido e trocado.', icone: 'revisao', preco: '', destaque: true }
  ] satisfies Servico[],

  dicas: [
    { titulo: 'Luz da injeção acendeu. E agora?', resumo: 'Nem sempre é grave, mas não dá para ignorar.',
      texto: 'Se a luz acender e o carro andar normal, dá para vir até a oficina com calma. Se a luz piscar ou o carro falhar, evite rodar: pode danificar o catalisador. Com o scanner, a gente lê o código do defeito e explica o que precisa ser feito antes de trocar qualquer peça.' },
    { titulo: 'De quanto em quanto tempo trocar o óleo?', resumo: 'Vale o que vier primeiro: quilometragem ou tempo.',
      texto: 'Siga o manual do seu carro. Em geral, óleo sintético a cada 10 mil km e semissintético ou mineral a cada 5 mil km, ou a cada 6 meses se você roda pouco. Troque o filtro junto. Carro que anda muito em trecho curto, na terra ou no trânsito pede troca mais cedo.' }
  ] satisfies Dica[],

  // Animação do motor. Com frames: 0, o site monta o motor desenhado em código.
  // Para usar fotos (public/img/motor/motor-001.webp até motor-030.webp), mude frames para 30. Veja docs/MOTOR.md.
  // Vídeo do Google Flow em quadros (scripts/quadros.sh). celular: false = no celular fica o motor desenhado (mais leve)
  // marcas: segundo do vídeo em que começa cada uma das 10 etapas do texto (duracao = tamanho do vídeo em segundos)
  motor: { frames: 120, pasta: '/img/motor/', prefixo: 'motor-', extensao: '.webp', celular: false,
    duracao: 8.04, marcas: [0, 0.35, 1.0, 1.8, 2.4, 3.0, 3.6, 4.2, 5.2, 6.0] },

  // Exemplo: { nome: 'Maria S.', cidade: 'São Miguel Arcanjo', estrelas: 5, texto: 'Texto real do cliente.' }
  depoimentos: [] as Depoimento[]
};

export const OUTRO_SERVICO = 'Outro / não sei qual é o defeito';
