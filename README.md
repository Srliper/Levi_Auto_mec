# Auto Mecânica Levi: site, app e versão de teste

Tudo num site estático só (sem build). Para publicar: importe este repositório na Vercel, sem configuração.

| Endereço   | O que é |
|------------|---------|
| `/`        | Site da oficina (São Miguel Arcanjo-SP): serviços, contato, avaliações e agendamento. |
| `/app/`    | App da oficina (orçamentos, ordens de serviço, agenda, clientes, lembretes, gestão). Começa **vazio**, já com nome, telefone, endereço, logo e tabela de preços da Levi. |
| `/teste/`  | **Versão de teste separada**: o mesmo app, com clientes e serviços de exemplo. Os dados ficam só no aparelho, separados do app de verdade, e nada vai para a nuvem. Boa para mostrar ao Levi. |

O app é o mesmo da 1ª oficina (Vaz), com a marca da Levi. Usa a mesma nuvem: cada oficina só vê os próprios dados.

## Site

- `dados.js`: textos, telefone, endereço, horário, preços, depoimentos e redes sociais do site. **Edite só este arquivo.**
- `img/`: logo e fotos. Troque `hero.jpg`, `banner.jpg` e `oficina.jpg` por fotos reais da oficina.
- O botão "Sou da oficina: abrir o app" e o agendamento usam o app em `/app/`.

## App (`app/`)

- Quem abre `/app/` sem ser da oficina volta para o site. O app abre no celular que já usa, no app instalado na tela inicial ou pelo link `/app/?app=1` (fica lembrado no celular).
- Primeiro uso: Ajustes → horário, preços (Ajustes → Serviços e preços) e PIN do dono. Depois, Ajustes → Nuvem para ligar a cópia na nuvem e a sincronização entre celulares.
- Pedidos do site direto no app: depois de entrar na nuvem, copie em Ajustes → Pedidos pelo site o código depois de `?o=` e cole em `pedidoOficina` no `config.js`.
- Código em `app/js/` (carregados nessa ordem: `base.js`, `dados.js`, `nuvem.js`, `recursos.js`, `telas.js`, `acoes.js`). Dados iniciais da Levi em `OFICINA_INICIAL`, no `app/js/base.js`.
- Ao mudar um arquivo do app, mude o nome do `CACHE` em `app/sw.js` para os celulares baixarem a versão nova.

## Versão de teste (`teste/`)

- `teste/index.html` carrega o código de `app/` com `window.MODO_TESTE = true`: dados de exemplo, faixa "Versão de teste" no topo, nuvem desligada e tudo guardado com nomes próprios (não mistura com o app de verdade, nem no mesmo celular).
- Em Ajustes da versão de teste: "Voltar aos dados de exemplo" e "Abrir o app de verdade".

## `config.js`

Vale para o site, o app e o teste: endereço da nuvem (chave publicável), código da Levi (`pedidoOficina`), contato do desenvolvedor e domínio. **Nunca** coloque aqui a chave secreta.

## Testar no computador

```bash
python3 -m http.server 8000
```

Abra http://localhost:8000 (site), http://localhost:8000/app/?app=1 (app) ou http://localhost:8000/teste/ (teste).

Testes automáticos (também rodam no GitHub a cada envio):

```bash
npm install && npx playwright install chromium && npm test
```
