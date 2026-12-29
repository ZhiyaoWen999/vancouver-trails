#!/usr/bin/env bash
# Rebuild the CC0 material tiles and upper sky hemisphere from Poly Haven.
# Use an optional cache directory to avoid downloading the original JPEGs again.
set -euo pipefail
cache="${1:-/tmp/vancouver-trails-textures}"
mkdir -p "$cache"
url=https://dl.polyhaven.org/file/ph-assets
sky=kloofendal_48d_partly_cloudy_puresky
for name in rock_face_04 aerial_rocks_02 rock_ground coast_sand_01; do
  if [[ ! -s "$cache/$name.jpg" ]]; then
    curl -fsSL "$url/Textures/jpg/1k/$name/${name}_diff_1k.jpg" -o "$cache/$name.jpg"
  fi
done
if [[ ! -s "$cache/$sky.jpg" ]]; then
  curl -fsSL "$url/HDRIs/extra/Tonemapped%20JPG/$sky.jpg" -o "$cache/$sky.jpg"
fi
magick "$cache/$sky.jpg" -thumbnail 4096x2048 -crop 4096x1024+0+0 +repage -strip -quality 90 dist/pacific-sky.webp
magick montage "$cache"/{rock_face_04,aerial_rocks_02,rock_ground,coast_sand_01}.jpg \
  -tile 2x2 -geometry 1024x1024+0+0 -strip -quality 86 dist/coast-range.webp
