// Ligação com o app (o mesmo app de todas as oficinas) e com a nuvem.
// A chave abaixo é a publicável: pode ficar no site. NUNCA coloque aqui a chave secreta.
window.VAZ_CONFIG = {
  appUrl: 'https://vazautomec.vercel.app/',
  nuvemUrl: 'https://olutrzdddpyrxjqkjphn.supabase.co',
  nuvemChave: 'sb_publishable_AaCnMYUbXif0KK44xDeePw_ReG7P0vB',
  // Código da Levi na nuvem: copie no /admin ("Copiar link de pedidos", é o que vem depois de ?o=).
  // Vazio: o formulário do site manda o pedido pelo WhatsApp.
  pedidoOficina: '',
  dominio: ''
};
