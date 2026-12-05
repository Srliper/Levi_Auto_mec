#!/usr/bin/env bash
# Transforma o vídeo do motor (Google Flow) em quadros WebP para o scroll do site.
# Uso: bash scripts/quadros.sh motor.mp4 [quantidade=120] [largura=1280]
set -euo pipefail
VIDEO="${1:?Informe o vídeo: bash scripts/quadros.sh motor.mp4}"
QTD="${2:-120}"
LARG="${3:-1280}"
DEST="public/img/motor"
command -v ffmpeg >/dev/null || { echo "Instale o ffmpeg: https://ffmpeg.org"; exit 1; }
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$VIDEO")
FPS=$(awk -v q="$QTD" -v d="$DUR" 'BEGIN { printf "%.4f", q / d }')
mkdir -p "$DEST"
rm -f "$DEST"/motor-*.webp
ffmpeg -v error -i "$VIDEO" -vf "fps=$FPS,scale=$LARG:-2:flags=lanczos" -c:v libwebp -quality 72 -compression_level 6 "$DEST/motor-%03d.webp"
N=$(ls "$DEST"/motor-*.webp | wc -l)
echo "Pronto: $N quadros em $DEST ($(du -sh "$DEST" | cut -f1))."
echo "Agora, em src/data/site.ts, use: motor: { frames: $N, ... }"
