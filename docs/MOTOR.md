# Animação do motor (seção "Tecnologia" do site)

Hoje o motor é **desenhado em código** (SVG dentro do `index.html`) e se monta peça por peça conforme a rolagem,
com GSAP + ScrollTrigger (`vendor/`). Não precisa de nenhuma imagem.

Se quiser trocar por uma sequência de fotos realistas (estilo vídeo da Apple):

1. Gere 30 imagens com os prompts abaixo, no mesmo tamanho (ex.: 1600 x 1000), fundo preto.
2. Converta para `.webp` e salve como `img/motor/motor-001.webp` … `img/motor/motor-030.webp`.
3. Em `dados.js`, mude `motor: { frames: 0, ... }` para `frames: 30`.

O site passa a desenhar as fotos num `<canvas>` sincronizado com a rolagem. Com "reduzir movimento" ligado no
celular, ou se o GSAP não carregar, aparece o motor montado, sem animação.

## Prompts (Midjourney / DALL-E 3)

Use sempre o mesmo início para manter a consistência. No Midjourney, acrescente `--ar 16:10 --style raw --seed 4242`
em todos; no DALL-E, peça "mesmo enquadramento e iluminação da imagem anterior".

**Base comum:** `studio product photography of a modern inline 4-cylinder car engine, three-quarter front view, pure black background, dramatic rim lighting in warm amber (#f5a623), soft reflections on the floor, ultra detailed metal textures, centered, same camera angle and lens (85mm) in every frame, photorealistic, 8k`

1. **Quadros 1 a 6, vista explodida:** `[base], fully exploded view, all engine parts floating apart in the air, engine block alone in the center, crankshaft, pistons, cylinder head, valve cover, timing belt and pulleys suspended around it with wide spacing, frame {N} of 30, parts slowly getting closer`
2. **Quadros 7 a 12, parte de baixo:** `[base], exploded view in progress, crankshaft and oil pan already mounted to the engine block, four pistons with connecting rods descending into the cylinders, cylinder head and valve cover still floating above, frame {N} of 30`
3. **Quadros 13 a 18, cabeçote:** `[base], head gasket and cylinder head being lowered onto the block, camshaft hovering just above the head, timing belt and pulleys floating on the left side, frame {N} of 30`
4. **Quadros 19 a 24, distribuição e ignição:** `[base], camshaft installed, timing belt wrapping the pulleys, amber valve cover with the word "LEVI" being lowered into place, four ignition coils floating above, frame {N} of 30`
5. **Quadros 25 a 30, motor pronto:** `[base], fully assembled engine, intake manifold, alternator and amber oil filter in place, subtle warm glow under the engine, hero shot, frame {N} of 30, final frame perfectly clean and symmetrical`

Troque `{N}` pelo número do quadro. Confira as imagens em sequência e descarte as que mudarem de ângulo.
