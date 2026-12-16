# Gerador de listas de ofertas (modelo "afiliado")

Ferramenta de uso próprio (página `afiliado.ssite.com.br`): cadastra links de ofertas por nicho e
subcategoria e sorteia a lista do dia sem repetir. Tudo roda no navegador: os dados ficam no
`localStorage` do aparelho (com backup/importação em JSON). Não usa o banco do ssite.

Código-fonte React + Tailwind em `src/` (veio de outra ferramenta; os links de exemplo inventados foram
retirados, ficam só os nichos e subcategorias vazios). Os ícones vêm de `react-icons/lu` (`src/vendor/lucide.tsx`).

Arquivos gerados (versionados): `public/static/afiliado/app.js` e `app.css`. Para gerar de novo: `./build.sh`.
O HTML da página é montado em `src/tpl-afiliado.js`.
