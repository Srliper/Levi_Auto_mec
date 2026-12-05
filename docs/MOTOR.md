# Intro do motor se montando no scroll (Google Flow → site)

Hoje o site monta um motor **desenhado em código** (10 peças, GSAP ScrollTrigger). Para trocar por um motor
**realista**, gere um vídeo no Google Flow, transforme em quadros e o site passa a "rodar o vídeo com o dedo":
rolou para baixo, o motor se monta; rolou para cima, ele se desmonta.

## 1. Gerar as duas imagens-chave (Flow → criar imagem)

Gere primeiro o **começo** (peças soltas) e depois o **fim** (motor montado), com o mesmo enquadramento.
Use as duas no passo 2 como "primeiro quadro" e "último quadro". Isso deixa o vídeo estável.

**Imagem A · peças soltas (primeiro quadro)**

```text
Exploded-view technical render of a modern 4-cylinder car engine, every part floating apart in mid-air along a vertical axis and perfectly aligned: engine block in the center, crankshaft below, four pistons with connecting rods above the cylinders, oil pan at the bottom, head gasket, cylinder head, camshaft, timing belt with pulleys on the left side, ignition coils and an orange valve cover with the word "LEVI" on top. Brushed steel and dark graphite metal, a few glowing orange accents, thin electric cyan rim light. Pure near-black studio background (#07090d), no floor, no text other than LEVI, no logos. Centered composition, front three-quarter view slightly from above, camera locked, cinematic lighting, shallow depth of field, ultra detailed, Unreal Engine 5 style render, 16:9.
```

**Imagem B · motor montado (último quadro)**

```text
The same modern 4-cylinder car engine fully assembled, identical camera angle, framing, scale and lighting as the exploded view: every part locked in place, orange valve cover with "LEVI" on top, timing belt and pulleys on the left, alternator and oil filter mounted. Brushed steel and dark graphite metal, glowing orange accents, thin electric cyan rim light, subtle orange glow on the ground beneath. Pure near-black studio background (#07090d), centered, camera locked, cinematic lighting, ultra detailed, Unreal Engine 5 style render, 16:9.
```

## 2. Gerar o vídeo (Flow → "Frames to Video", modelo Veo)

Coloque a **Imagem A** como primeiro quadro e a **Imagem B** como último quadro, duração de 8 segundos:

```text
Cinematic product animation: the floating engine parts assemble themselves into a complete engine in a precise mechanical sequence. First the crankshaft slides into the block, then the four pistons drop into the cylinders one after another, the oil pan rises from below, the head gasket and the cylinder head lower onto the block, the camshaft slides in from the right, the timing belt wraps around the pulleys on the left, the ignition coils and the orange "LEVI" valve cover snap on top, and finally the alternator and oil filter lock into place. Each part moves smoothly with a small mechanical click and a brief orange spark of light at the contact point. LOCKED-OFF STATIC CAMERA: no camera movement, no zoom, no cuts, no rotation of the whole engine. Constant near-black background (#07090d), consistent lighting, orange and electric cyan accents, no text, no people, no hands, no tools. Smooth, even pacing from the first frame to the last frame.
```

Dicas para dar certo:

- **Câmera parada é o mais importante.** Se o vídeo girar ou der zoom, o scroll fica estranho. Gere de novo até sair parado.
- Gere 2 ou 3 versões e escolha a mais "limpa" (sem peças deformando ou sumindo).
- Fundo quase preto (#07090d) faz o vídeo se misturar ao site sem borda.
- Se quiser vertical para celular, gere outra versão em 9:16 (opcional; o site já ajusta o 16:9 no celular).

Baixe o vídeo em MP4 (a maior qualidade disponível).

## 3. Transformar o vídeo em quadros

Mais fácil: **mande o MP4 para o desenvolvedor** que ele coloca no site.

Ou, com o [ffmpeg](https://ffmpeg.org) instalado, na pasta do projeto:

```bash
bash scripts/quadros.sh caminho/do/motor.mp4
```

O script cria `public/img/motor/motor-001.webp`, `motor-002.webp`… (cerca de 120 quadros, 1280 px, ~3 a 6 MB no total)
e mostra quantos quadros saíram.

Dica: se o motor ocupa só o meio do vídeo, recorte antes para ele ficar maior na tela
(o vídeo atual foi recortado assim, e os pretos foram escurecidos para sumir no fundo):

```bash
ffmpeg -i motor.mp4 -an -vf "crop=800:720:240:0,colorlevels=rimin=0.07:gimin=0.07:bimin=0.07" -crf 14 motor-recorte.mp4
bash scripts/quadros.sh motor-recorte.mp4 120 800
```

## 4. Ligar no site

Em `src/data/site.ts`, troque `frames: 0` pelo número de quadros que o script mostrou:

```ts
motor: { frames: 120, pasta: '/img/motor/', prefixo: 'motor-', extensao: '.webp' },
```

Pronto: o site desenha os quadros num `<canvas>` conforme a rolagem, e as 10 etapas do texto acompanham.
O vídeo aparece em telas a partir de 1024 px; no celular continua o motor desenhado (mais leve). Para usar o vídeo
também no celular, troque `celular: false` por `celular: true`. Com economia de dados ou internet 2G/3G, fica o desenho.
Com "reduzir movimento" ligado no celular, aparece o motor montado, sem animação. Para voltar ao motor desenhado,
use `frames: 0`.
