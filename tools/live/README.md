# Telão de live (modelo "live")

Código-fonte (React + Tailwind) do telão e do controle. Servidor em `src/live.js`; estado na tabela
`live_rooms` (migração 0010). A chave secreta do controle fica em `config.live.key` da página.

- Telão (público, para capturar na transmissão): `slug.ssite.com.br/` ou `/telao`
- Controle (link secreto): `slug.ssite.com.br/controle#k=CHAVE` — a chave vai depois do `#`, então não aparece em registros.
- Sincronização por espera longa (`GET /api/live/slug?e=..&c=..&w=1`): o pedido só volta quando há novidade (ou ~17 s).

Arquivos gerados (versionados): `public/static/live/{telao,controle}.js` e `live.css`. Para gerar de novo: `./build.sh`.
