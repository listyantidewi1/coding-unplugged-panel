#!/bin/sh
# Buat zip siap pasang untuk hosting statis: sh tools/paket.sh <hasil.zip>
# Isinya diambil dari commit terakhir, tanpa berkas khusus pengembangan.
set -e
cd "$(dirname "$0")/.."
git archive --format=zip --prefix=coding-unplugged/ -o "${1:-coding-unplugged.zip}" HEAD \
  index.html manifest.webmanifest sw.js PASANG.md css fonts icons js
