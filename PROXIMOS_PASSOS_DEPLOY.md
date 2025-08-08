# Próximos passos externos para colocar em produção

## 1) Repositório Git e proteção de branch
- **Criar repo remoto** (GitHub/GitLab) e publicar `main`.
- **Proteger `main`**: exigir PR, checks do CI verdes e pelo menos 1 review.

## 2) Vercel (hosting do Next.js)
1. No painel da Vercel: Import Project → selecione o repositório.
2. Build command: `npm run build`; Output: automático (Next.js). Node 20.
3. Variáveis de ambiente (Project Settings → Environment Variables):
   - Defina qualquer variável do frontend que precise ser exposta (ex.: `NEXT_PUBLIC_SUPABASE_URL`).
   - Secrets de backend (se usar rotas server) SEM prefixo `NEXT_PUBLIC_`.
4. Conecte Preview/Prod a branches:
   - Preview: PRs
   - Production: branch `main`

## 3) Domínio e HTTPS
1. Adicione domínio customizado no projeto Vercel.
2. Atualize DNS (CNAME para `<project>.vercel.app` ou A/AAAA conforme instruções).
3. Aguarde emissão automática de TLS.

## 4) Supabase (opcional, se usar)
1. Criar projeto Supabase.
2. Configurar Auth (provedores, templates de e-mail se necessário).
3. Definir políticas de RLS por tabela.
4. Criar/versão de migrations no repo (via Supabase CLI) e aplicar em produção.
5. Definir variáveis no Vercel:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - Segredos privados (ex.: service role) apenas se usados em server actions/route handlers.

## 5) Observabilidade e qualidade
- Erros do front: Sentry (SDK para Next.js) ou similar.
- Uptime: monitorar `GET /api/healthz`.
- Auditar Lighthouse após deploy.

## 6) CI/CD (já adicionado neste repo)
- Workflow `.github/workflows/ci.yml` executa: lint → type-check → build em push/PR para `main`.
- Configure proteção da branch para exigir o check `ci`.

## 7) Rotina operacional
- Deploy: merge em `main` dispara deploy em produção (Vercel conectado ao Git).
- Rollback: revert commit/merge → novo deploy automático.
- Backups (DB): habilitar backups automáticos no provedor (Supabase) e testar restore periodicamente.

---

Checklist rápido
- [ ] Repo remoto criado e `main` protegido com checks do CI.
- [ ] Projeto importado na Vercel com Node 20 e environment variables definidas.
- [ ] Domínio configurado e TLS ativo.
- [ ] (Se aplicável) Supabase com RLS ativo e migrations aplicadas.
- [ ] Monitoramento de `/api/healthz` e erros configurado.


