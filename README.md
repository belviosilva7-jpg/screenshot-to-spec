# FootScope

Plataforma de calendário e análise estatística de futebol com dados verificáveis.

## Funcionalidades

- Calendário de jogos com pesquisa e filtros por competição e estado.
- Dados normalizados de partidas e histórico de sincronização.
- Cobertura de competições devolvida pelo fornecedor.
- Contas e perfis através do Supabase.
- Base estatística para probabilidades de resultados.

## Desenvolvimento

Requisitos: Bun e Node.js compatível com a versão usada pelo Vite.

```sh
bun install --frozen-lockfile
bun run dev
```

## Verificações

```sh
bun run test
bun run build
```

## Integração football-data.org

O servidor chama diretamente `https://api.football-data.org/v4` e envia o token no cabeçalho `X-Auth-Token`. Configura `API_AUTH_TOKEN` apenas no ambiente privado do servidor. Nunca uses variáveis `VITE_*` para segredos.

Consulta [docs/environment.md](docs/environment.md) para as variáveis de ambiente e sincronização agendada.
