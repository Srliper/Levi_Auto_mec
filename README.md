# Auto Mecânica Levi: site, app e versão de teste

| Endereço   | O que é |
|------------|---------|
| `/`        | Site da oficina (São Miguel Arcanjo-SP): topo com celular 3D mostrando o app, intro com o motor se montando no scroll, serviços, rastreamento do carro, avaliações e agendamento. |
| `/app/`    | App da oficina (orçamentos, ordens de serviço, agenda, clientes, lembretes, gestão). Começa **vazio**, já com nome, telefone, endereço, logo e tabela de preços da Levi. |
| `/teste/`  | **Versão de teste separada**: o mesmo app, com clientes e serviços de exemplo. Os dados ficam só no aparelho e nada vai para a nuvem. Boa para mostrar ao Levi. |

O app usa a mesma base e a mesma nuvem da 1ª oficina (Vaz), cada oficina vendo só os próprios dados, mas com
**visual próprio da Levi** (`app/css/levi.css`): tema escuro com vidro fosco, laranja + ciano elétrico, fontes
Saira, botões que afundam ao toque com onda de luz e menu inferior flutuante.

## Publicar (Vercel)

Importe o repositório na Vercel. O `vercel.json` já diz tudo: `npm ci`, `npm run build`, pasta `out/`.
O site é gerado como arquivos estáticos (não precisa de servidor), e `public/app` e `public/teste` vão junto, sem mudança.

## Site (Next.js)

Tecnologia: **Next.js 16 (App Router, exportação estática) + React 19 + TypeScript + Tailwind CSS 4 + Motion +
GSAP ScrollTrigger + react-hook-form/zod + ícones Lucide**. Fontes servidas pelo próprio site (Saira Condensed, Inter, Orbitron).

- `src/data/site.ts`: textos, telefone, endereço, horário, preços, serviços, dicas, depoimentos, redes e mapa. **Para mudar conteúdo, edite só este arquivo.**
- `src/components/`: uma seção por arquivo (`Hero`, `MotorScroll`, `Servicos`, `ProvaSocial`, `Rastreamento`, `Sobre`, `Agendamento`, `Rodape`, `Cabecalho`).
- `src/lib/`: rastreamento (`rastreio.ts`), pedido para o app (`pedido.ts`), configuração (`config.ts`) e utilidades.
- `src/app/globals.css`: cores, fontes e componentes do tema (laranja neon `#ff6b00`, ciano `#22e4ff`, fundo `#07090d`).
- `public/`: app, teste, `config.js` (compartilhado com o app) e imagens.

Destaques:

- **Intro com o motor no scroll:** logo depois do topo, o motor se monta peça por peça conforme a rolagem (10 etapas).
  Para um motor realista feito no Google Flow, siga [docs/MOTOR.md](docs/MOTOR.md) (prompts prontos + `scripts/quadros.sh`).
- **Rastreamento real:** o cliente cola o link de acompanhamento que o app manda pelo WhatsApp e vê o carro andar pelas
  etapas (Recepção → Aprovado → Em manutenção → Pronto → Entregue). Atualiza a cada 30 s. Também abre por `/?t=CODIGO#rastrear`.
  "Veja uma demonstração" simula o conserto.
- **Agendamento:** validação em tempo real. Com `pedidoOficina` no `config.js`, o pedido cai direto no app; sem ele, sai pronto no WhatsApp.
- **Acessibilidade:** HTML semântico, foco visível, teclado, ARIA no menu e no rastreamento, contraste AA e "reduzir movimento" respeitado.

Rodar no computador:

```bash
npm ci
npm run dev        # http://localhost:3000
npm run build      # gera out/
npm test           # 16 testes (site, app e teste) no Chromium
```

O "back-end" é a mesma nuvem do app (Supabase): o rastreamento usa a função `rastreio_ver` e o agendamento grava em `pedidos`.

## App (`app/`)

- Quem abre `/app/` sem ser da oficina volta para o site. O app abre no celular que já usa, no app instalado na tela inicial ou pelo link `/app/?app=1` (fica lembrado no celular).
- Primeiro uso: Ajustes → horário, preços (Ajustes → Serviços e preços) e PIN do dono. Depois, Ajustes → Nuvem para ligar a cópia na nuvem e a sincronização entre celulares.
- Pedidos do site direto no app: depois de entrar na nuvem, copie em Ajustes → Pedidos pelo site o código depois de `?o=` e cole em `pedidoOficina` no `config.js`.
- Código em `public/app/js/` (carregados nessa ordem: `base.js`, `dados.js`, `nuvem.js`, `recursos.js`, `telas.js`, `acoes.js`). Dados iniciais da Levi em `OFICINA_INICIAL`, no `public/app/js/base.js`.
- Ao mudar um arquivo do app, mude o nome do `CACHE` em `public/app/sw.js` para os celulares baixarem a versão nova.

## Versão de teste (`teste/`)

- `teste/index.html` carrega o código de `app/` com `window.MODO_TESTE = true`: dados de exemplo, faixa "Versão de teste" no topo, nuvem desligada e tudo guardado com nomes próprios (não mistura com o app de verdade, nem no mesmo celular).
- Em Ajustes da versão de teste: "Voltar aos dados de exemplo" e "Abrir o app de verdade".

## `config.js`

Vale para o site, o app e o teste: endereço da nuvem (chave publicável), código da Levi (`pedidoOficina`), contato do desenvolvedor e domínio. **Nunca** coloque aqui a chave secreta.

## Testar no computador

```bash
npm run build && python3 -m http.server 8000 -d out
```

Abra http://localhost:8000 (site), http://localhost:8000/app/?app=1 (app) ou http://localhost:8000/teste/ (teste).
Os testes automáticos (`npm test`) também rodam no GitHub a cada envio.
