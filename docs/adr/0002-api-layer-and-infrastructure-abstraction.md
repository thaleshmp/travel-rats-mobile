# ADR 0002 — API como fronteira de aplicação e de infraestrutura

- **Status:** aceito
- **Supersede:** ADR 0001, decisões 1 e 2
- **Contexto:** o produto precisa de uma camada de API própria e de baixo acoplamento com o provedor de banco/serviços. A experiência mobile e as regras do produto devem continuar estáveis se a infraestrutura for substituída.

## Decisão

A arquitetura será:

```text
Expo mobile → API HTTP do Travel Rats → portas/adaptadores → Supabase (primeiro provedor)
```

- O mobile conversa somente com a API do Travel Rats para operações de produto. Não importa `supabase-js`, não recebe chaves do Supabase e não depende de tabelas, RPCs ou nomes de colunas.
- A API própria é a fronteira estável do produto. Rotas validam o contrato HTTP e delegam a casos de uso; regras de negócio ficam na camada de aplicação/domínio.
- Casos de uso dependem de interfaces/portas para autenticação, conteúdo, check-ins, progresso, pontos e inventário. Adaptadores implementam essas portas para Supabase.
- Supabase é o primeiro provedor de persistência e serviços. Projeto e Auth são configurados no Dashboard; migrations SQL versionadas ficam em `api/db/migrations/` e são aplicadas por um runner próprio (`api/src/db/migrateCli.ts`) usando `MIGRATION_DATABASE_URL` separado da conexão runtime. Não depender da Supabase CLI.
- Credenciais administrativas e detalhes do provedor ficam somente no servidor. A API autentica e autoriza as operações; RLS e permissões do banco são defesa em profundidade.
- O contrato mobile↔API é independente do schema do banco e será documentado (OpenAPI ou contrato equivalente). Tipos gerados do banco permanecem internos à API; o mobile usa tipos do contrato HTTP.

## Consequências

- ✅ É possível substituir Supabase sem reescrever telas ou o contrato consumido pelo mobile.
- ✅ As regras de check-in, pontos e conquistas podem ser testadas sem Supabase usando portas e doubles/fakes; testes de integração validam adaptadores e migrations em um projeto de desenvolvimento/teste dedicado.
- ✅ Segredos de serviço não são distribuídos no app.
- ⚠️ A API própria adiciona um serviço a desenvolver, hospedar, monitorar e proteger.
- ⚠️ Trocar de provedor exige implementar novos adaptadores e migrar dados/migrations; não significa portabilidade automática ou custo zero.
- ⚠️ Recursos Supabase-específicos, como Auth, Storage e PostGIS, devem ficar atrás de portas. Se um recurso não puder ser abstraído sem perder comportamento importante, documentar essa dependência e o custo de saída.

## Limites de responsabilidade

- **Mobile:** interface, apresentação de estados, cache local e coleta de dados do dispositivo (por exemplo, localização); sem regras de negócio autoritativas.
- **API:** autenticação/autorização da aplicação, validação de entrada, casos de uso e contrato HTTP.
- **Adaptador Supabase:** consultas, transações, geodados e tradução entre o modelo de aplicação e o schema Supabase/Postgres.
- **Migrations/seeds:** SQL versionado em `api/db/migrations/` e `api/db/seeds/`; um runner próprio registra versões/checksums no banco e aplica cada arquivo dentro de transação. Mudanças de schema nunca são feitas apenas pelo Dashboard.

## Próximos passos

1. O runner próprio foi implementado e passou testes unitários; ainda não existe migration SQL nem houve acesso para escrita no banco.
2. Completar `MIGRATION_DATABASE_URL` e `MIGRATION_TARGET=production` em `api/.env`, sem compartilhar valores; usar `npm run db:status -- --target production` como verificação somente leitura.
3. Definir o schema inicial e criar a primeira migration; validar em um projeto descartável antes de qualquer aplicação em produção.
4. Uma aplicação em produção exige `--confirm-production`, revisão do diff/backup e confirmação explícita do usuário.
