// Configuração do site (raiz), do app (/app) e da versão de teste (/teste).
// Aqui vai só informação pública. A chave abaixo é a publicável. NUNCA coloque aqui a chave secreta.
window.VAZ_CONFIG = {
  // Endereço do app. Vazio: usa o app deste mesmo site (pasta app/).
  appUrl: '',

  // Nuvem (Supabase): a mesma das outras oficinas. Cada oficina só vê os próprios dados.
  nuvemUrl: 'https://olutrzdddpyrxjqkjphn.supabase.co',
  nuvemChave: 'sb_publishable_AaCnMYUbXif0KK44xDeePw_ReG7P0vB',

  // Código da Levi na nuvem: depois de entrar na nuvem pelo app (Ajustes → Nuvem), copie em
  // Ajustes → Pedidos pelo site o texto depois de "?o=" e cole aqui.
  // Vazio: o formulário do site manda o pedido pelo WhatsApp.
  pedidoOficina: '',

  // Nome e WhatsApp do desenvolvedor: aparecem em Ajustes do app ("Falar com o desenvolvedor").
  desenvolvedor: 'Luís Fernando Bedim',
  contatoDev: '(15) 99830-2282',

  // Local da oficina no Google Maps: aparece no site, no app e nas páginas do cliente ("Como chegar").
  mapa: 'https://maps.app.goo.gl/4oqgvptNpKwpTDEF6',

  // Instagram da oficina: aparece no app e nas páginas do cliente.
  instagram: 'https://www.instagram.com/auto_mecanica_levi/',

  // Domínio próprio da oficina, quando estiver ligado (ex.: 'mecanicalevi.com.br').
  dominio: ''
};
