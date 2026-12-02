# Modelo "Vendas escuro" (vendas2)

Código-fonte (React + Tailwind) do modelo baseado na página do Método LP em React.
Os arquivos gerados ficam versionados, então o site não precisa compilar nada para funcionar:

- `public/static/vendas2/app.js`  – parte que roda no navegador (animações, vídeo, perguntas)
- `public/static/vendas2/app.css` – estilos (Tailwind compilado)
- `src/vendas2-ssr.js`            – parte que monta o HTML no servidor

Para gerar de novo depois de mudar algo em `src/` (precisa de react, react-dom, esbuild e tailwindcss 4):

    esbuild src/entry-client.tsx --bundle --minify --format=iife --target=es2019 --jsx=automatic --define:process.env.NODE_ENV='"production"' --outfile=../../public/static/vendas2/app.js
    esbuild src/entry-ssr.tsx --bundle --minify --format=esm --platform=neutral --main-fields=module,main --target=es2020 --jsx=automatic --define:process.env.NODE_ENV='"production"' --outfile=../../src/vendas2-ssr.js
    node tw.mjs && esbuild out/app.css --minify --outfile=../../public/static/vendas2/app.css
