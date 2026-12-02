# Mural interativo de casamento (modelo "mural")

Código-fonte (React + Tailwind) da página do convidado, do telão e do painel da noiva.
O servidor (rotas, banco) fica em `src/mural.js`; os recados na tabela `mural_messages` (migração 0008)
e as fotos no KV, em `mu/<página>/<id>`. As configurações do evento ficam em `config.mural` da página.

Arquivos gerados (versionados): `public/static/mural/{guest,wall,painel}.js` e `mural.css`.
Para gerar de novo: `./build.sh` (precisa de react, react-dom, pdf-lib, esbuild e tailwindcss 4 em /opt/npm-tools).

O QR Code usa o gerador de Kazuhiko Arase (licença MIT), em `src/vendor/qr`.
