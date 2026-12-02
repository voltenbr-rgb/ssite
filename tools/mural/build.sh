#!/bin/sh
# Gera public/static/mural/{guest,wall,painel}.js e mural.css a partir de src/
set -e
cd "$(dirname "$0")"
ES=/opt/npm-tools/node_modules/.bin/esbuild
OUT=../../public/static/mural
mkdir -p $OUT
for e in guest wall painel; do
  NODE_PATH=/opt/npm-tools/node_modules $ES src/entry-$e.tsx --bundle --minify --format=iife --target=es2019 --jsx=automatic \
    --alias:@=./src --define:process.env.NODE_ENV='"production"' --legal-comments=none --outfile=$OUT/$e.js
done
node tw.mjs
$ES out/mural.css --minify --outfile=$OUT/mural.css
