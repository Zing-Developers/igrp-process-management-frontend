# Verificação — Endurecimento de segurança

Status: implementação verificada estaticamente e com build de produção; validação num ambiente autenticado pendente (T-07).

| Critério | Estado | Evidência |
| --- | --- | --- |
| AC-01 | PASS | `package.json` fixa `next` em `15.5.31`; `pnpm install --frozen-lockfile` confirma o lockfile; `node_modules/next` é 15.5.31; `sharp` continua 0.35.5. A nova consulta OSV de 29 de dezembro de 2026 não lista advisories para `next` (antes: 7). Resta GHSA-rfgr-cjwv-66j6 em `semver` 7.8.5 (transitivo, sem entrada não confiável). |
| AC-02 | PASS (estático/build) | `getMiddlewareMatchers` do Next 15.5.31, com `basePath` `/apps/igrp-process-management` e vazio: o middleware corre em `/`, `/api-keys`, `/task-management/a.b`, `/process-instances/1.2` (também `.rsc`) e nas restantes páginas; exclui `/api/auth/session`, `/api/health`, `/apps/*`, `/health`, `/_next/*` e os ficheiros de `public/` (ico, png, svg, webp, webmanifest). Os matchers compilados em `.next/server/functions-config-manifest.json` dão o mesmo resultado. |
| AC-03 | PASS (estático) | `toClientSession` com um JWT que contém `refreshToken`, `session_id`, `idToken`, `sub` e `jti` devolve só `user`, `expires`, `accessToken` e `error`; sem token devolve `null`. Atribuir um `JWT` a `IRNSessionInput` falha com TS2741. |
| AC-04 | RETIRADO | FR-04 retirado por decisão do responsável. `src/middleware.ts` volta a devolver `sdkMiddleware(request)` sem alterações; o SDK continua a enviar `x-session-id`. |
| AC-05 | PASS | `tsc --noEmit` (exit 0), Biome nos 4 ficheiros alterados (sem erros; 1 aviso `as any` anterior em `src/actions/igrp/layout.ts:27`), `git diff --check` e `next build` em Node 22.23.5 passaram. |

## Pendente

- T-07: validar num ambiente autenticado. `/api-keys` passa a exigir route mapping em System Administration; sem ele redireciona para `/forbidden`.
