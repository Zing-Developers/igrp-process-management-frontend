# Endurecimento de segurança: dependências, matcher e sessão no cliente

Status: Aprovado (pedido do responsável em 29 de dezembro de 2026, após a auditoria de segurança)

## Objetivo

Corrigir as três falhas prioritárias da auditoria de segurança do repositório:
versão vulnerável do Next.js, páginas que o middleware não controla e envio do
JWT completo da NextAuth ao navegador.

## Âmbito

Incluído: `package.json`/`pnpm-lock.yaml` (Next.js), `config.matcher` de
`src/middleware.ts`, `configLayout` e o tipo de sessão de
`libs/irn-core-framework`.

Excluído: APIs de System Administration e route mappings, Keycloak, o callback
`session` da NextAuth (o `accessToken` continua disponível no cliente, como
hoje em `/api/auth/session`), o código interno de `@irn/irn-auth-sdk`, cabeçalhos
de segurança HTTP, Dockerfile/CI e os restantes achados da auditoria.

## Requisitos

### FR-01 — Next.js sem advisories conhecidos alcançáveis

`next` fica fixado numa versão exata `>= 15.5.29` (corrige GHSA-p3m5-59mp-jv5r,
GHSA-7qx7-33qx-rqx2, GHSA-2464-fhr4-w9xw, GHSA-4jqv-mc3x-m676,
GHSA-mcj8-r9mp-w47p, GHSA-f3mh-rxg3-f5g2 e GHSA-pc58-hwjq-p385). O lockfile
resolve essa versão e `sharp` mantém-se `>= 0.35.5`.

### FR-02 — Middleware em todas as páginas

O middleware corre em todos os caminhos de página, incluindo os que começam por
`api`, `apps` ou `health` sem serem esses segmentos (por exemplo `/api-keys`) e
os segmentos dinâmicos com ponto (por exemplo `/task-management/a.b`). Ficam
excluídos apenas `/api/*`, `/apps/*`, `/_next/*`, `/health` e ficheiros estáticos
pelas extensões conhecidas. A raiz `/` continua a ser tratada dentro da função
(FR-03 de `sdk-route-access-control`). A exclusão de `/api/*` de FR-06 de
`sdk-route-access-control` mantém-se.

### FR-03 — Sessão do cliente sem segredos

O servidor entrega ao navegador apenas os campos que o callback `session` já
expõe: `user` (`name`, `email`, `image`), `expires`, `accessToken` e `error`.
Nunca `refreshToken`, `session_id`, `idToken` nem outros claims do JWT.
`IRNSessionInput` aceita apenas `Session | null`, para que o compilador recuse
um JWT.

### FR-04 — Retirado

A remoção do cabeçalho `x-session-id` que o SDK acrescenta à resposta foi
retirada por decisão do responsável (29 de dezembro de 2026): a aplicação não
altera esse cabeçalho, e o responsável reporta-o aos donos de `@irn/irn-auth-sdk`.

## Critérios de aceitação

- **AC-01 (FR-01):** `package.json` fixa `next` em `15.5.29` ou superior; o lockfile resolve essa versão; uma nova consulta OSV não lista advisories para `next`.
- **AC-02 (FR-02):** O compilador de matchers do Next instalado, com e sem `basePath`, aplica o middleware a `/api-keys`, `/task-management/a.b`, `/process-instances/1.2` e às páginas existentes, e exclui `/api/auth/*`, `/api/health`, `/_next/*`, `/health` e os ficheiros de `public/`.
- **AC-03 (FR-03):** Um JWT de exemplo com `refreshToken`, `session_id` e `idToken` produz uma sessão de cliente sem esses campos e com `user`, `expires`, `accessToken` e `error`; sem token o resultado é `null`. O TypeScript recusa passar um `JWT` ao `IRNRootLayout`.
- **AC-04 (FR-04):** Retirado com FR-04; `src/middleware.ts` devolve a resposta do SDK sem alterações.
- **AC-05:** `tsc --noEmit`, Biome nos ficheiros alterados e `next build` passam.

## Impacto conhecido

`/api-keys` passa a exigir um route mapping em System Administration. Sem ele, o
`denyByDefault` redireciona para `/forbidden` (o comportamento exigido por FR-02
de `sdk-route-access-control`). `docs/IRN_PAGE_ACCESS_IMPLEMENTATION_GUIDE.md`
já regista esse mapping como pendente.

## Risco residual

- Um segmento dinâmico terminado numa extensão estática (por exemplo `/task-management/x.js`) continua excluído; os identificadores atuais são UUID.
- O SDK continua a enviar `session_id` ao navegador no cabeçalho de resposta `x-session-id`; reportado pelo responsável aos donos do SDK.
- O `accessToken` continua legível por JavaScript no navegador (callback `session`); retirá-lo exige rever os consumidores do cliente.
