# bfin-web

Frontend web do bfin (Next.js 15 App Router) que consome a API Fastify (`bfin`) via proxy server-side autenticado pelo Auth0.

Domínio de produção: <https://app.bfincont.com.br>

## Stack

| Camada | Escolha |
|---|---|
| Framework | Next.js 15 (App Router, RSC, Node runtime) |
| Auth | `@auth0/nextjs-auth0` v4 |
| Estilo | Tailwind v4 + shadcn/ui (base-ui/Radix) |
| State server | TanStack Query v5 |
| State client | Zustand (conta ativa) |
| Forms | react-hook-form + zod |
| HTTP client | `openapi-fetch` + tipos via `openapi-typescript` |
| Tabelas | TanStack Table v8 |
| Charts | Recharts |
| Datas | date-fns + react-day-picker |
| Testes | Vitest + Testing Library + Playwright |
| Lint/format | ESLint + Prettier |
| Pkg manager | pnpm 10 |

## Pré-requisitos

- Node.js 22.14+
- pnpm 10 (`corepack enable && corepack prepare pnpm@10.33.2 --activate`)
- API `bfin` acessível para gerar tipos (`pnpm gen:api`)

## Setup local

```bash
cp .env.example .env.local      # ajustar valores
pnpm install
pnpm gen:api                    # baixa /openapi.json da API e gera lib/api-types.ts
pnpm dev                        # http://localhost:3000
```

A API `bfin` precisa estar rodando antes de `gen:api`. Em desenvolvimento, suba a API via `docker compose up` no repositório `bfin` e aponte `BFIN_API_URL=http://localhost:3001`.

## Variáveis de ambiente

Configurar via `.env.local` (dev) ou ambiente do container (prod). Consultar `.env.example`.

| Variável | Obrigatória | Descrição |
|---|---|---|
| `AUTH0_SECRET` | sim | Segredo aleatório ≥32 chars usado para criptografar a sessão |
| `AUTH0_BASE_URL` | sim | URL pública da app (`http://localhost:3000` em dev, `https://app.bfincont.com.br` em prod) |
| `AUTH0_ISSUER_BASE_URL` | sim | URL do tenant Auth0 (`https://<tenant>.auth0.com`) |
| `AUTH0_CLIENT_ID` | sim | Client ID da application Auth0 (Regular Web Application) |
| `AUTH0_CLIENT_SECRET` | sim | Client secret da application |
| `AUTH0_AUDIENCE` | sim | API identifier registrado no Auth0 (e.g. `https://api.bfincont.com.br`) |
| `AUTH0_SCOPE` | sim | Escopos solicitados — padrão `openid profile email` |
| `BFIN_API_URL` | sim | URL da API Fastify (proxy interno, não exposta ao browser) |

`BFIN_API_URL` pode apontar para `http://api:3000` em rede docker compose ou para `https://api.bfincont.com.br` em produção. O proxy `app/api/bfin/[...path]/route.ts` recupera o `accessToken` via `getAccessToken()` e injeta `Authorization: Bearer ...` — o token nunca chega ao browser.

## Scripts

| Script | Função |
|---|---|
| `pnpm dev` | Servidor de desenvolvimento (`next dev`) |
| `pnpm build` | Build de produção (Next standalone) |
| `pnpm start` | Servir build de produção |
| `pnpm lint` | ESLint |
| `pnpm format` / `pnpm format:check` | Prettier write/check |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm gen:api` | Baixa `${BFIN_API_URL}/openapi.json` e gera `lib/api-types.ts` |
| `pnpm test` | Vitest (unit + integration) |
| `pnpm test:e2e` | Playwright E2E |

## Estrutura

```
bfin-web/
├── app/
│   ├── (auth)/login/
│   ├── (app)/                  # rotas autenticadas (protegidas via middleware.ts)
│   │   ├── layout.tsx          # AccountSwitcher + sidebar/topbar
│   │   ├── page.tsx            # dashboard
│   │   ├── transactions/
│   │   ├── accounts/
│   │   ├── categories/
│   │   ├── debts/
│   │   ├── goals/
│   │   ├── projections/
│   │   └── members/
│   ├── api/
│   │   ├── auth/[...auth0]/    # handler Auth0 SDK v4
│   │   └── bfin/[...path]/     # proxy server-side (injeta bearer)
│   └── layout.tsx
├── components/ui/              # shadcn/ui
├── features/                   # hooks/schemas/components por domínio
├── lib/
│   ├── api-client.ts           # openapi-fetch
│   ├── api-types.ts            # gerado por pnpm gen:api (não editar à mão)
│   ├── auth.ts
│   └── query-client.ts
├── middleware.ts               # protege (app)/* via Auth0 session
└── scripts/gen-api.mjs
```

## Fluxo de autenticação

1. Usuário acessa `/` autenticado → `middleware.ts` redireciona para `/login` se sessão Auth0 ausente.
2. Login via Auth0 (`/api/auth/login`) → callback popula cookie `appSession` HTTP-only.
3. Componente cliente chama API via `lib/api-client.ts` → `fetch('/api/bfin/<path>')`.
4. Route handler `/api/bfin/[...path]` recupera `accessToken` via `getAccessToken()` e encaminha à API Fastify com `Authorization: Bearer ...`.
5. Refresh token rotacionado pelo SDK; logout via `/api/auth/logout`.

Não existe CORS público entre browser e API — a única origem que chama a API é o proxy interno do Next, server-side.

## Geração de tipos da API

`pnpm gen:api` baixa o `openapi.json` exposto pela API Fastify (gerado por `@fastify/swagger` + `fastify-type-provider-zod`) e gera `lib/api-types.ts`. `openapi-fetch` consome esses tipos para garantir contrato end-to-end.

CI executa `pnpm gen:api` em cada build (`vars.BFIN_API_URL`). Para builds offline ou regeneração local, basta apontar `BFIN_API_URL` para uma instância acessível.

## Testes

- **Unit / componentes**: `pnpm test` (Vitest + Testing Library, jsdom).
- **E2E**: `pnpm test:e2e` (Playwright). Em CI roda contra produção (`https://app.bfincont.com.br`) após deploy. Localmente, defina `BASE_URL=http://localhost:3000` antes de rodar.

## Build de produção

`Dockerfile` multi-stage produz imagem `next standalone`:

```bash
docker build -t bfin-web .
docker run --rm -p 3000:3000 --env-file .env.local bfin-web
```

A imagem expõe porta `3000`, healthcheck via `fetch('/')` e roda como user `node`.

## Deploy

CI/CD: `.github/workflows/ci.yml` (typecheck + lint + gen:api + build) e `.github/workflows/deploy.yml` (build/push GHCR + deploy SSH na VPS).

Fluxo automático em push para `master`:

1. CI valida typecheck/lint/build.
2. `deploy.yml` builda imagem `ghcr.io/<owner>/bfin-web:<sha>` (e `:latest`).
3. SSH para VPS (`secrets.DEPLOY_HOST`, user `deploy`):
   - `cd /opt/bfin/app`
   - `docker compose -f docker-compose.vps.yml --env-file /opt/bfin/.env pull web`
   - `docker compose -f docker-compose.vps.yml --env-file /opt/bfin/.env up -d web`
   - aguarda healthcheck (até 60s).
4. Validação TLS: `curl -sfI https://app.bfincont.com.br`.
5. Smoke test E2E Playwright contra produção.
6. Falhas notificam via Telegram (`secrets.TELEGRAM_*`).

### Caddy

`api.bfincont.com.br` continua roteando para a API + `/mcp`. `app.bfincont.com.br` aponta para o container `web` na rede docker compose interna. Configuração no repositório `bfin` (`caddy/Caddyfile`).

### Envs em produção

Definidas em `/opt/bfin/.env` na VPS (compartilhado com `bfin`):

```
AUTH0_BASE_URL=https://app.bfincont.com.br
AUTH0_ISSUER_BASE_URL=https://<tenant>.auth0.com
AUTH0_CLIENT_ID=...
AUTH0_CLIENT_SECRET=...
AUTH0_AUDIENCE=https://api.bfincont.com.br
AUTH0_SCOPE=openid profile email
AUTH0_SECRET=...
BFIN_API_URL=http://api:3000
```

`BFIN_API_URL` aponta para o serviço `api` na rede compose — comunicação interna, sem expor a API ao Caddy diretamente para o browser.

## Decisões e contexto

- **Repositório separado** (não monorepo): deploy/CI/versionamento isolados; promoção a monorepo pnpm é trivial depois.
- **Proxy server-side, não SPA**: token Auth0 nunca toca o browser, sem CORS público, refresh transparente.
- **Tipos via `openapi-typescript`**: zero acoplamento de build entre `bfin` e `bfin-web`; spec é a fonte da verdade.
- **Auth0 unificado**: API e MCP usam o mesmo issuer + audience. Detalhes do cutover em [`bfin/docs/oidc-migration.md`](https://github.com/<owner>/bfin/blob/master/docs/oidc-migration.md).

A change `add-web-frontend` em `bfin/openspec/changes/` documenta o plano original (proposal, design, specs, tasks).

## Troubleshooting

- **`pnpm gen:api` falha**: confirmar que a API responde em `${BFIN_API_URL}/openapi.json`. Em prod, esse endpoint é público; em dev, depende da API estar rodando.
- **Login Auth0 redireciona em loop**: verificar `AUTH0_BASE_URL` e callback URLs registrados no tenant (`<base>/api/auth/callback`).
- **`401` em chamadas via `/api/bfin/*`**: token expirou ou audience errada. Confirmar `AUTH0_AUDIENCE` igual ao registrado na API e checar logs do route handler.
- **Build Docker quebra em `pnpm build`**: garantir que `pnpm gen:api` rodou (`lib/api-types.ts` existe) — em CI esse passo precede o build.
