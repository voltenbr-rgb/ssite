#!/bin/sh
# Gera public/static/live/{telao,controle}.js e live.css a partir de src/
set -e
cd "$(dirname "$0")"
ES=/opt/npm-tools/node_modules/.bin/esbuild
OUT=../../public/static/live
mkdir -p $OUT
for e in telao controle; do
  NODE_PATH=/opt/npm-tools/node_modules $ES src/entry-$e.tsx --bundle --minify --format=iife --target=es2019 --jsx=automatic \
    --alias:@=./src --define:process.env.NODE_ENV='"production"' --legal-comments=none --outfile=$OUT/$e.js
done
node tw.mjs
$ES out/live.css --minify --outfile=$OUT/live.css
