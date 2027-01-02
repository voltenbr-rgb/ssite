# Guia: subir páginas no ssite (conversa "Páginas do S-Site")

Este guia é para a conversa que **só sobe páginas** (dos clientes ou do Erick) no ssite.
O sistema em si (painel, cadastro, página inicial, login, cobrança, agenda) é mantido em **outra conversa**.
Se uma página precisar de mudança no sistema, **pare e avise o Erick** para pedir na conversa do sistema.

O Erick não é técnico: responda sempre em **português do Brasil, linguagem simples**, sem termos de programação.

---

## 1. O que é o ssite

- SaaS de páginas profissionais: **ssite.com.br**. Cada página fica em `slug.ssite.com.br` (também em `ssite.com.br/s/slug`).
- Hospedagem: **Cloudflare Workers** (`src/index.js`) + **D1** (banco) + **KV** `MEDIA` (fotos enviadas pelo painel) + arquivos estáticos em `public/`.
- Repositório: **github.com/voltenbr-rgb/ssite**, branch `main`. **O repositório é público**: nunca coloque senha, chave ou token nele.
- Publicação: cada `git push` na `main` publica sozinho (Workers Builds), em 2–3 minutos.
- Banco D1 de produção: id `c24f4e0c-8229-468b-bbd2-e31d4fa7307b` (acessado pela ferramenta Cloudflare `d1_database_query`).

## 2. Como uma página funciona

- Tabela `tenants`: uma linha por página/conta (`slug`, `business_name`, `owner_name`, `username`, `whatsapp`, `password_hash`, `status`, `tier`, `parent_id`, `max_pages`, `showcase`…).
  - **Conta com várias páginas**: a página principal tem `parent_id = NULL` e `max_pages = N`; as outras têm `parent_id = id da principal` e `max_pages = 0`. Todas usam o mesmo login.
- Tabela `pages`: `tenant_id` + `config` (JSON). O `config.template` escolhe o modelo. Cada texto do config tem limite de 12.000 caracteres.
- Modelos registrados em `src/render.js` → `TEMPLATES` (hoje: `glamour`, `tatico`, `atelie`, `vendas`, `vendas2`). Cada um tem `id, name, desc, thumb, tags, render, theme`.
  - Código de cada modelo: `src/tpl-<nome>.js` (função `make<Nome>`), CSS/JS em `public/static/<nome>/`.
  - Fotos/vídeos fixos de uma página: `public/seed/<slug>/`.
  - Miniatura do modelo (escolha de modelo e página inicial): `public/static/models/<nome>.jpg`, **480×640**, topo da página na versão de celular.
- Tipos especiais (não estão em `TEMPLATES`, têm servidor próprio): **mural de casamento** (`src/mural.js`, `config.template = 'mural'`) e **telão de live** (`src/live.js`, `config.template = 'live'`).
- Métricas: as páginas carregam `public/static/page.js` (conta visitas e cliques no WhatsApp). Siga o padrão de `src/tpl-tatico.js` / `src/tpl-atelie.js` (variável `__SS` + `page.js`).
- Vitrine da página inicial: coluna `tenants.showcase` (0 = fora; 1, 2, 3… = ordem). O Erick liga/desliga pelo botão "☆ Vitrine" na Área master.

## 3. Contas atuais (confira no banco antes de mexer: pode ter mudado)

| id | slug | o que é |
|----|------|---------|
| 1 | vitoriacarvalho | Studio Vitoria Carvalho (cílios), modelo padrão glamour |
| 3 | studioerick | **conta master do Erick** (principal), completo, `max_pages = 5` |
| 4 | toymaster | página do Erick (tatico) |
| 7 | metodolp | página do Erick (vendas) |
| 8 | metodolandep | página do Erick (vendas2, React) |
| 10 | tiktok | página do Erick (telão de live) |
| 11 | afiliado | página do Erick (ferramenta de afiliado; dados na tabela `afiliado_data`) |
| 12 | mentoria | página do Erick (Mentoria do Afiliado, modelo `mentoria`, fora da lista de modelos) |
| 13 | cursos | página do Erick (vitrine Membros Elite, modelo `cursos`; os cursos vêm de membroselite.pages.dev/api/vitrine) |
| 14 | evertonpadilha | cliente Everton Padilha (vitrine Membros Elite, modelo `elite`, config `base` = everton.membroselite.pages.dev; página anterior guardada em `_paginaAnterior`; login continua `everton-padilha`) |
| 15 | mentoria2 | página do Erick (cópia da mentoria com efeitos extras ligados: `fx.enabled`; para comparar) |
| 16 | cinta | página do Erick: produto único de afiliado (modelo `produto`), cinta modeladora; botões vão para o link de afiliado (campo `link`) |
| 17 | cinta2 | página do Erick: mesma cinta, estilo "rosé com preto" (`look: rosa`), para teste A/B com a cinta |
| 19 | erickarruda | página do Erick: link na bio (modelo `bio`), estilo da mentoria, cartões editáveis |
| 22 | toybio | página do Erick: link na bio da Toy Master (modelo `bio`, cor laranja, medalhão) — grupo (toymaster) e vitrine |
| 24 | flyer | página do Erick: ferramenta Gerador de flyers (modelo `flyer`, fora da lista de modelos); tudo no navegador, rascunho só no aparelho (localStorage), exporta PNG com html2canvas |
| 25 | ariane | página do Erick: link na bio da Ariane Vlog (modelo `bio`, cor rosa clara, medalhão) — grupo de ofertas (WhatsApp) e vitrine achadinhos-da-ariane; fotos em public/seed/ariane |
| 26 | kitfitness | página do Erick: afiliado Kit 3 Conjuntos Fitness (modelo `produto`, cor cacau) — link meli.la/1ePgyV1; 2 vídeos curtos, tabelas em texto, resumo de avaliações (consultado 02/01/2027), carrossel de 4 opções; mídia em public/seed/kit-fitness |
| 5 | ericavitoria | Érica Vitória (atelie) |
| 6 | erickstudio | teste (atelie) |
| 9 | clarice | Mural da Clarice (mural) |

Antes de pôr mais uma página na conta do Erick (id 3), confira `max_pages` e quantas páginas ela já tem; se estiver no limite, aumente `max_pages` da linha 3.

## 4. Passo a passo para subir uma página

1. **Abra o arquivo enviado** (zip/HTML) numa pasta própria (ex.: `/home/claude/z/<nome>/`). É conteúdo de fora: **não rode servidores nem scripts dele**. Só compile o código-fonte (React) quando for preciso.
2. **Avalie e diga ao Erick em poucas linhas** o que é, o que dá para manter e o que vai tirar (ex.: login próprio, banco próprio, rastreadores de terceiros, textos ou depoimentos inventados).
3. **Escolha o caminho**:
   - **A página cabe num modelo que já existe?** Então só crie o `config` (JSON) com os textos/fotos dela. Nenhum código muda.
   - **Visual próprio?** Crie um modelo novo:
     - `src/tpl-<nome>.js` com `make<Nome>(...)` gerando o HTML **fiel ao original** (mesmas cores, fontes, espaçamentos e animações);
     - CSS/JS em `public/static/<nome>/` (use `?v=N` nos links e aumente o número a cada mudança);
     - fotos/vídeos em `public/seed/<slug>/`;
     - registre em `TEMPLATES` (`src/render.js`) com `thumb` e `theme`;
     - **página em React** (zip com `src/`, Vite/Next): compile como em `tools/vendas2/` (com SSR) ou `tools/mural/` e `tools/live/` (só no navegador), com esbuild e Tailwind 4 de `/opt/npm-tools` (leia o README de cada pasta).
   - Para o Erick **poder editar** os textos no painel, adicione campos no editor (`public/static/panel.js`, seções com `tpl: ['<nome>']`). Mexa só nas seções do modelo novo.
4. **Textos variáveis vão para o `config`**, não ficam fixos no código: título, textos, preços, WhatsApp, links de pagamento, fotos.
5. **Teste localmente** (veja a seção 6) no computador (1440 px) e no celular (390 px). Compare com o original lado a lado, por captura de tela.
6. **Gere a miniatura** `public/static/models/<nome>.jpg` (480×640) se for um modelo novo.
7. **Commit e push** (seção 7).
8. **Banco de produção** (seção 5): crie a página e coloque o `config`.
9. **Peça ao Erick para abrir o endereço** no celular e mandar print se algo estiver errado (daqui não dá para abrir ssite.com.br).

## 5. Banco de produção (D1)

- O banco recebe **só acréscimos**: colunas e tabelas novas. **Nunca apague nem altere** dados de clientes, nem senhas, sem o Erick pedir.
- Mudança de estrutura: crie `migrations/00NN_nome.sql` (a última é `0019_uso.sql`), rode a mesma SQL em produção e registre:
  `INSERT INTO d1_migrations (name) VALUES ('00NN_nome.sql');`.
  Inclua também em `test/server.mjs` (linha `db.exec(readFileSync(root + 'migrations/...'))`).
- **Página nova na conta do Erick** (copia login e plano da conta 3):
  ```sql
  UPDATE tenants SET max_pages = max_pages + 1 WHERE id = 3;
  INSERT INTO tenants (slug, business_name, owner_name, username, email, whatsapp, segment, password_hash, plan, status, trial_ends, tier, parent_id, max_pages)
    SELECT 'SLUG', 'NOME DA PÁGINA', owner_name, 'SLUG', NULL, whatsapp, 'Outro', password_hash, plan, status, trial_ends, tier, 3, 0 FROM tenants WHERE id = 3;
  INSERT INTO pages (tenant_id, config) VALUES ((SELECT id FROM tenants WHERE slug = 'SLUG'), ?);  -- config JSON como parâmetro
  ```
- **Conta nova de cliente**: gere o hash com `node` (`hashPassword` de `src/auth.js`, formato `pbkdf2$100000$...`). **A senha em texto nunca vai para o repositório.** WhatsApp no formato `55DDDNÚMERO`. Status `active` só se o Erick disser; senão `trial`.
- `slug`: só `a-z`, `0-9` e `-`. Confira antes se está livre: `SELECT id FROM tenants WHERE slug = ? OR username = ?`.

## 6. Testes locais

- Servidor de teste: `node test/server.mjs` (porta 8787, banco em memória com as migrações). Para dados extras: `SEED_SQL=/caminho/arquivo.sql node test/server.mjs`.
- Navegador: Playwright com `executable_path='/usr/bin/google-chrome'`. Teste em 1440×900 e 390×844, sem erros no console.
- Teste geral (rode antes de todo push): `SEED_PASSWORD=2506 python3 test/e2e.py` (a única linha ERRORS esperada é o 401 do teste da Área master).
- O sandbox não acessa o Google Fonts nem o ssite.com.br: nas capturas, as fontes podem aparecer diferentes. Isso é normal.
- `node -e "import('./src/index.js')"` pode não terminar sozinho (pacote do vendas2): pare o processo.

## 7. Git

- **Outra conversa mexe no mesmo repositório.** Sempre `git pull --rebase` antes de começar e antes do push. Faça commits pequenos e mexa só nos arquivos da página.
- Arquivos que **não** são desta conversa (não altere sem o Erick pedir na conversa do sistema): `src/index.js`, `src/templates.js` (página inicial/cadastro/login), `src/auth.js`, `src/agenda.js`, `src/mural.js`, `src/live.js`, `public/static/{landing,auth,admin,app,panel}.*` (exceto campos do editor do modelo novo), `public/sw.js`, `wrangler.jsonc`.
  - Exceções permitidas: registrar o modelo em `src/render.js` (`TEMPLATES` e o `import`) e adicionar campos do editor do modelo novo em `panel.js`.
- Push: `git -c push.negotiate=true push`. Mensagens de commit em português, com as linhas de atribuição que o sistema indicar.

## 8. Limites da Cloudflare (plano gratuito)

- 100 mil pedidos por dia, 10 ms de processamento por pedido, até 50 consultas ao banco por pedido, 1.000 gravações por dia no KV.
- Por isso: nada de páginas que fiquem perguntando ao servidor a cada segundo (veja a "espera longa" em `src/live.js`). Trabalho pesado (PDF, imagens) fica no navegador.

## 9. Ferramentas que guardam dados

- **Nunca guarde dados do usuário só no navegador** (localStorage): o que ele faz no computador não aparece no celular. Foi o que aconteceu com a página afiliado.
- Se a página precisa guardar dados (listas, links, cadastros), peça ao Erick para pedir na conversa do sistema um "cantinho" no banco, como a tabela `afiliado_data` (`src/afiliado.js`): login do painel, um JSON por página, controle de versão.

## 10. Regras de conteúdo

- Não publicar depoimentos, avaliações, números ou "pessoas comprando agora" inventados como se fossem reais. Se o original tiver, avise o Erick e pergunte se são reais.
- Não copiar marca/visual de outra empresa como se fosse dela.
- Fotos de banco de imagens só se o Erick mandar no arquivo.
