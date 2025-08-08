# Guia Feynman — passo a passo prático para levar o *micro-SaaS* (React + Vite + Supabase) à produção

Vou explicar **cada passo** com clareza (o *porquê*), *como executar* (com comandos e checagens) e *como testar que você entendeu* (Feynman). Vou apontar premissas e riscos reais — sem gentilezas desnecessárias.

---

## Pré-condições (suposições explícitas)

1. Frontend em **React + Vite** (o `code/react` que você já tem).
2. Backend/DB: **Supabase** (Auth, Postgres, Storage) — pode ser self-hosted ou SaaS.
3. Repositório Git (GitHub/GitLab).
   Se alguma suposição for falsa, adapte os passos correspondentes — o essencial do fluxo permanece o mesmo.

---

## Resumo em 7 passos (visão rápida)

1. Preparar repositório e branch principal.
2. Padronizar build & env (Vite).
3. Provisionar backend (Supabase) e configurar RLS/secrets.
4. Criar pipeline CI (testes → build → deploy).
5. Configurar hosting do front (Vercel / Netlify) e domínio/HTTPS.
6. Testes de produção, monitoramento e backups.
7. Rotina operacional: migrations, rollbacks, alertas.

Agora vamos detalhar cada passo com *ferramentas, comandos, verificações e armadilhas*.

---

# 1) Preparar repositório e branch principal — *o que e porquê*

**O que**: ter um `main` (produção) e `develop`/`feature/*` para PRs.
**Porquê**: controle de versão = capacidade de reverter e auditar mudanças; deploy automático só a partir de `main`.

**Como (prático)**:

```bash
git init
git add .
git commit -m "inicial: UI LogicSaaS"
git branch -M main
git remote add origin git@github.com:seu-usuario/logic-saas.git
git push -u origin main
```

**Cheque**: criar PR de uma branch `feature/ui` e garanta que CI roda antes de merge.

**Falácia comum**: “deploy direto na main é mais rápido” — é falso para produção, porque elimina revisão, testes e rollback simples.

---

# 2) Build, variáveis e modo produção (Vite) — *o que, porquê e comandos*

**Princípio**: no frontend você transforma código dev em artefato estático otimizado. Vite faz isso com `npm run build`. Confirme que variáveis sensíveis não são expostas.

**Importante**: **variáveis de ambiente expostas ao cliente precisam do prefixo `VITE_`** (Vite só injeta no bundle variáveis com esse prefixo). Isso afeta chaves de cliente (ex.: `VITE_SUPABASE_URL`). ([vitejs][1])

**Como (scripts)** — `package.json`:

```json
"scripts": {
  "dev": "vite",
  "build": "vite build",
  "preview": "vite preview"
}
```

**Como (build)**:

```bash
npm ci
npm run build     # gera pasta `dist/`
npm run preview   # testa o build localmente
```

**Checagem rápida**:

* `dist/` existe após `build`.
* `npm run preview` exibe app idêntico ao que será publicado.

**Atenção**: não coloque chaves sensíveis sem prefixo VITE no client; prefira rotas serverless para ações que precisam de segredo.

**Relevância da escolha de host**: plataformas modernas detectam Vite e automatizam deploy. Vercel autodetecta Vite e facilita deploys; a prática padrão é subir o repo e deixar o host fazer deploy automático. ([Vercel][2], [vitejs][3])

---

# 3) Backend (Supabase) — provisionamento, auth e segurança

**Porquê**: a lógica, usuários e dados residem aqui. Proteção correta (RLS, migrations, backups) evita perda e vazamento.

**Conceito essencial (Feynman)**:

* *Banco* = fonte única da verdade; *Auth* conecta identidades às rows; *RLS* (Row Level Security) é a regra que impede leitura/escrita indevida. Não é “opcional”. ([Supabase][4])

**Como (prático, SaaS Supabase)**:

1. Crie um projeto no dashboard Supabase.
2. Configure **Auth** (e.g., provedores OAuth se necessário).
3. Crie schema SQL e **migrations** (versão do schema no Git). Use Supabase CLI localmente para desenvolver e gerar migrations. ([Supabase][5])

**Comandos úteis (local dev)** — (exemplos genéricos; consulte a CLI):

```bash
# instalar supabase cli
# supabase login
supabase init
supabase start         # roda Postgres + Auth localmente via Docker
# desenvolva e gere migrations via SQL files versionadas
```

**Checklist de segurança**:

* Habilitar **RLS** e políticas mínimas por role. ([Supabase][4])
* Nunca comitar chaves privadas. Use secrets do host/CI.
* Backups automáticos (use o recurso da Supabase ou agende dumps).

**Armadilha comum**: confiar em “cliente só consulta” — dados públicos em front podem ser extraídos. Use RLS e endpoints controlados.

---

# 4) Pipeline CI (testes → build → deploy)

**Princípio**: cada commit que for para `main` deve passar por testes e somente então ser publicado. Isso evita regressões em produção.

**Opções**:

* Conectar repositório ao Vercel/Netlify (deploy automático de `main`). ([Vercel][6], [Netlify Docs][7])
* Ou: usar **GitHub Actions** (ou GitLab CI) para controlar build e invocar o CLI do host (ex.: `vercel --prod`). Vercel tem guia para usar GitHub Actions. ([Vercel][8])

**Exemplo mínimo — GitHub Actions + Vercel (YAML)**:

```yaml
name: build-and-deploy
on:
  push:
    branches: [ main ]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: npm ci
      - run: npm test         # rodar testes unitários
      - run: npm run build
      - run: npx vercel --prod --token ${{ secrets.VERCEL_TOKEN }}
```

**(configure `VERCEL_TOKEN` nos Secrets)**

**O que testar no CI**:

* Lint (ESLint) — falhar se erros.
* Unit tests — cobertura mínima (> X%) (você decide).
* Build — garante artefato gerado.
* Smoke tests (opcional) — executar requests à build deployada em preview antes de promover.

**Falha comum**: não testar build no CI (local build ≠ build em CI por diferenças de node/npm). Faça o build no CI.

---

# 5) Hosting do Frontend e domínio

**Escolha prática**: **Vercel** para React/Vite é o caminho de menor atrito (detecta Vite, integra Git, TLS automático). Alternativa: **Netlify** também tem suporte claro a Vite. Ambas automatizam HTTPS e previews. ([Vercel][2], [Netlify Docs][7])

**Passos (Vercel, via Git integration)**:

1. No Vercel: “Import Project” → escolha seu repo → configure build command `npm run build` e output `dist/` (Vercel detecta Vite automaticamente). ([Vercel][2])
2. Defina variáveis de ambiente no dashboard (ex.: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`). **Nunca** comitar `.env.production`. Lembre: prefixo `VITE_` para expor variáveis ao bundle. ([vitejs][1])
3. Adicione domínio customizado no Vercel e atualize DNS (A/CNAME). Vercel provisiona TLS automaticamente.

**Verificações pós-deploy**:

* Acesse `https://seu-dominio.com` e verifique console de rede (sem erros 500/401).
* Rodar Lighthouse (audit) mínimo — performance/accessibility/SEO.

---

# 6) Testes em produção, monitoramento e SLOs

**Porquê**: deploy em produção sem monitoramento é assumir que “nada vai quebrar” — isso é ingenuidade.

**O que implantar**:

* **Sentry** ou similar para erros em runtime (JS + backend).
* **Logs** do Supabase (consulta, falhas) e alertas em erro de queries.
* Uptime/health checks (ping endpoint `/healthz`).
* Backups diários do DB e testes de restore.

**Smoke test básico (manual)**:

1. Criar usuário de teste via UI.
2. Logar e executar um exercício; verifique gravação no DB (via Supabase dashboard).
3. Fazer logout; tentar acessar rota protegida e checar 401.

---

# 7) Migrations, deploys e rollback (operacional)

**Migrations**:

* Mantenha migrations no Git. Execute migrations em pipeline controlado antes de expor alteração que depende do schema.
* Faça alterações não destrutivas primeiro (ex.: adicionar coluna `NULLABLE`), deploy frontend, só depois migrar para `NOT NULL` se necessário.

**Rollback**:

* Rollback do frontend: reverter commit e merge → CI fará redeploy do commit anterior.
* Rollback do DB é caro; prefira estratégia de *forward-compatible* migrations + backups. Nunca dependa de `downgrade` automático.

---

# Checklist final de produção (simples e direto)

* [ ] Repo com `main` protegido e PRs obrigatórios.
* [ ] Scripts: `npm run build`, `npm test`, `npm run lint`.
* [ ] Variáveis de ambiente definidas no host (sem commits de segredos). ([vitejs][1])
* [ ] Supabase: Auth configurado + RLS habilitado + backups. ([Supabase][4])
* [ ] CI: lint → test → build → deploy (preview + prod). ([Vercel][8])
* [ ] Monitoramento de erros e health checks.
* [ ] Domínio e TLS ativos.

---

# Falhas típicas e críticas (seja crítico)

* **Commitar chaves**: risco imediato de vazamento e uso malicioso — remova e revogue chaves comprometidas.
* **Migrar DB destrutivamente** sem backup: perda de dados.
* **Confiar apenas em testes manuais**: automatize testes.
* **Expor secrets com `VITE_`**: qualquer variável `VITE_` será visível no client. Coloque só o que precisa estar no frontend. ([vitejs][1])

---

# Como Feynman: teste rápido que prova que você entendeu

Explique em voz alta (ou escreva) **cada** um desses pontos, em linguagem de um estudante curioso:

1. O que faz `npm run build` e por que eu preciso dele?
2. Por que não devo colocar `DB_PASSWORD` como `VITE_DB_PASSWORD`?
3. O que é RLS e qual ataque ele bloqueia?
4. Se um deploy quebrar, qual é o passo mínimo para rollback no frontend e no banco?
5. Como meu CI garante que o que chega em `main` já foi testado?

Se você responder cada um de forma curta e correta — você **entendeu**.

---

## Fontes práticas e documentação oficial (para referência rápida)

* Vercel — Vite integration / deploy best practices. ([Vercel][2])
* Vite — guia de deploy estático e comandos de build. ([vitejs][3])
* Netlify — Vite setup (alternativa ao Vercel). ([Netlify Docs][7])
* Supabase — CLI, local dev e recomendações de uso (Auth, RLS, backups). ([Supabase][5])
* Guia Vercel + GitHub Actions para quem quer CI sob controle. ([Vercel][8])

---

Se quiser, eu **faço o próximo passo prático** agora:

* gero o arquivo de **GitHub Actions** completo para o seu repo (com secrets listados e checks); **ou**
* gero um checklist de deploy que seu DevOps pode colar e seguir (com comandos exatos e validações).

Diga qual você prefere — eu já tenho toda a lista de passos, permissões e exemplos prontos.

[1]: https://vite.dev/guide/env-and-mode?utm_source=chatgpt.com "Env Variables and Modes - Vite"
[2]: https://vercel.com/docs/frameworks/frontend/vite?utm_source=chatgpt.com "Vite on Vercel"
[3]: https://vite.dev/guide/static-deploy?utm_source=chatgpt.com "Deploying a Static Site - Vite"
[4]: https://supabase.com/docs/guides/auth/architecture?utm_source=chatgpt.com "Auth architecture | Supabase Docs"
[5]: https://supabase.com/docs/guides/local-development?utm_source=chatgpt.com "Local Development & CLI | Supabase Docs"
[6]: https://vercel.com/docs/git/vercel-for-github?utm_source=chatgpt.com "Deploying GitHub Projects with Vercel"
[7]: https://docs.netlify.com/build/frameworks/framework-setup-guides/vite/?utm_source=chatgpt.com "Vite on Netlify"
[8]: https://vercel.com/guides/how-can-i-use-github-actions-with-vercel?utm_source=chatgpt.com "How can I use GitHub Actions with Vercel?"
