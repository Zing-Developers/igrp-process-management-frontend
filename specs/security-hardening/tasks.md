# Tarefas — Endurecimento de segurança

Status: Implementado; validação num ambiente autenticado pendente

- [x] T-01 Criar spec, tarefas, verificação e a linha no painel.
- [x] T-02 Atualizar `next` para `15.5.31` (último patch da linha 15.5) e o lockfile; repetir a consulta OSV — AC-01.
- [x] T-03 Substituir o matcher e verificá-lo com o compilador de matchers do Next — AC-02.
- [x] T-04 Entregar ao cliente apenas a sessão pública e restringir `IRNSessionInput` — AC-03.
- [x] T-05 Remover `x-session-id` das respostas do middleware — AC-04.
- [x] T-06 Executar `tsc`, Biome e `next build` e registar a evidência — AC-05.
- [ ] T-07 Validar num ambiente autenticado: `/api-keys` com e sem route mapping, rota dinâmica com ponto, HTML sem `refreshToken`/`session_id` e resposta sem `x-session-id` — AC-02 a AC-04.
