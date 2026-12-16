#!/bin/sh
# Gera public/static/afiliado/app.js e app.css a partir de src/
set -e
cd "$(dirname "$0")"
ES=/opt/npm-tools/node_modules/.bin/esbuild
OUT=../../public/static/afiliado
mkdir -p $OUT
NODE_PATH=/opt/npm-tools/node_modules $ES src/entry.tsx --bundle --minify --format=iife --target=es2019 --jsx=automatic \
  --alias:@=./src --alias:lucide-react=./src/vendor/lucide.tsx --define:process.env.NODE_ENV='"production"' --legal-comments=none --outfile=$OUT/app.js
node tw.mjs
$ES out/afiliado.css --minify --outfile=$OUT/app.css
