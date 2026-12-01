/* Conteúdo do site da Auto Mecânica Levi.
   Para mudar textos, preços, depoimentos ou redes sociais, edite só este arquivo.

   PREÇOS: deixe preco: '' para mostrar "Orçamento grátis". Para mostrar preço, escreva por exemplo preco: '120,00'
   (o site mostra "A partir de R$ 120,00"). Só coloque o preço que o dono confirmar.

   DEPOIMENTOS: só coloque avaliações reais, com a autorização do cliente. Copie do Google ou do WhatsApp.
   Enquanto a lista estiver vazia, o site mostra a nota do Google e o botão para ver as avaliações lá. */
window.SITE = {
  nome: 'Auto Mecânica Levi',
  curto: 'a Levi',      // como o nome aparece no meio das frases
  sigla: 'LEVI',        // começo do código do pedido (LEVI-XXXX)
  slogan: 'Seu carro em boas mãos, no bairro Vila Rica.',
  telefone: '(15) 99766-0572',
  whatsapp: '5515997660572',
  endereco: 'Av. Viticultores, 258 · Vila Rica · São Miguel Arcanjo - SP',
  mapa: 'https://www.google.com/maps/place/Auto+Mec%C3%A2nica+Levi/@-23.8853969,-47.9892654,17z',
  // Troque pelo horário real quando o Levi confirmar, ex.: ['Segunda a sexta: 8h às 18h', 'Sábado: 8h às 12h']
  horario: ['Horário: consulte pelo WhatsApp'],

  // Nota do Google: confira no Google Maps e atualize de vez em quando.
  google: { nota: '4,9', total: 21 },

  redes: {
    instagram: '',  // cole o link, se a oficina tiver
    facebook: '',   // cole o link da página, se tiver
    tiktok: '',
    youtube: ''
  },

  servicos: [
    { id: 'oleo',        nome: 'Troca de Óleo e Filtros',       texto: 'Óleo certo para o seu motor, filtros novos e conferência dos níveis.', icone: 'oleo',        preco: '', destaque: true },
    { id: 'freios',      nome: 'Freios e Suspensão',            texto: 'Pastilhas, discos, amortecedores e barulhos na roda.',                   icone: 'freio',       preco: '', destaque: true },
    { id: 'alinhamento', nome: 'Alinhamento e Balanceamento',   texto: 'Carro puxando para um lado ou volante tremendo.',                         icone: 'roda',        preco: '', destaque: true },
    { id: 'diagnostico', nome: 'Diagnóstico Eletrônico',        texto: 'Luz da injeção acesa? Leitura com scanner e explicação do defeito.',    icone: 'scanner',     preco: '', destaque: false },
    { id: 'ar',          nome: 'Ar-Condicionado Automotivo',    texto: 'Ar fraco ou com cheiro: limpeza, carga de gás e filtro de cabine.',      icone: 'ar',          preco: '', destaque: false },
    { id: 'revisao',     nome: 'Revisão Completa',              texto: 'Revisão preventiva com lista do que foi conferido e trocado.',          icone: 'revisao',     preco: '', destaque: true }
  ],

  // Exemplo (apague as barras // para usar):
  // { nome: 'Maria S.', cidade: 'São Miguel Arcanjo', estrelas: 5, texto: 'Texto real do cliente.' },
  depoimentos: []
};
