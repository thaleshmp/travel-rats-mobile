# Revisão técnica · Progresso do jogador (API + app)

Revisão da refatoração que moveu as regras do jogo das funções do banco para a API
(commits `api@dae1a23` e `mobile@2a0fce2`). Cada ponto traz a avaliação, a recomendação
e uma estimativa no padrão do backlog (`XS` ≈ 2h · `S` ≈ 4h · `M` ≈ 8h · `L` ≈ 16h).

**Classificação**

- 🐞 **Problema real**: precisa ser corrigido.
- ✅ **Decisão intencional**: está correto; só documentado.
- ⏳ **Otimização prematura**: não vale o custo agora.
- 💡 **Melhoria**: vale fazer, sem urgência.

**Medições de referência** (API no Mac em Lisboa, banco no Supabase, dezembro de 2026)

| Etapa | Tempo |
| --- | --- |
| Ida e volta ao banco (`select 1`) | ~47 ms |
| Check-in no banco (5 idas e voltas) | ~240–330 ms |
| Validação do token no Supabase Auth | ~105–150 ms por requisição |
| Conexão nova com o banco (TLS) | ~440 ms |

---

## Ordem sugerida

| # | Item | Classificação | Est. | Área |
| --- | --- | --- | --- | --- |
| 1 | [R-03 · Corrida no `loadProfile`](#r-03--corrida-no-loadprofile) | 🐞 | XS | api |
| 2 | [R-11 · Timeouts explícitos](#r-11--timeouts-explícitos) | 🐞 | S | api, mobile |
| 3 | [R-04 · Pool de conexões e instrumentação](#r-04--instrumentar-cada-etapa) | 🐞 / 💡 | S | api |
| 4 | [R-05 · Validar o JWT localmente (JWKS)](#r-05--validar-o-jwt-localmente-jwks) | 💡 | S | api |
| 5 | [R-12 · Testes com Postgres real](#r-12--testes-de-integração-com-postgres-real) | 🐞 | M | api, infra |
| 6 | [R-08 a R-10 · Loading](#-loading-e-experiência) | 💡 | S | mobile |
| 7 | [R-02 · Validar o certificado SSL](#r-02--ssl-sem-validação-de-certificado) | 🐞 antes do deploy | XS | api, infra |
| — | [R-06 · UPDATE sem efeito no `lockProfile`](#r-06--update-sem-efeito-no-lockprofile) | ⏳ | — | api |

---

## 🔴 Críticos

### R-01 · Migrations reescritas e checksums
**Classificação:** ✅ Decisão intencional.

O banco de desenvolvimento foi reconstruído: o registro antigo
(`app_private.schema_migrations`) foi apagado e as 5 migrations novas foram aplicadas.
O `npm run db:status -- --target development` mostra 5 aplicadas e nenhuma pendente.

Reescrever só foi aceitável porque esse era o único banco. Se existir outro ambiente
com as migrations antigas (outra máquina, homologação, produção), o executor vai
recusar rodar por causa da diferença de checksum, e esse banco precisaria ser
reconstruído também.

**Regra a partir de agora:** nunca editar uma migration já aplicada em um banco
compartilhado. Toda mudança vira um arquivo novo.

- [ ] Confirmar que não existe outro banco com as migrations antigas.

### R-02 · SSL sem validação de certificado
**Classificação:** 🐞 Problema real, só para produção. **Est.:** XS.

`src/app.ts` usa `ssl: { rejectUnauthorized: false }`. A conexão é criptografada, mas a
API não confere se o servidor é mesmo o Supabase, o que permite alguém se passar pelo
banco no meio do caminho. Em desenvolvimento local o risco é baixo.

**Recomendação:**
- Baixar o certificado CA no painel do Supabase (Database → SSL Configuration).
- Passá-lo ao `pg` com `ssl: { ca }`, lido de uma variável de ambiente (por exemplo `DATABASE_CA_CERT`).
- Ativar **Enforce SSL** no painel.
- Obrigatório antes de qualquer deploy.

### R-03 · Corrida no `loadProfile`
**Classificação:** 🐞 Problema real, raro, correção barata. **Est.:** XS.

`loadProfile()` usa `INSERT ... ON CONFLICT DO NOTHING` seguido de um `SELECT` na mesma
instrução. No isolamento padrão do Postgres (READ COMMITTED), com duas requisições
simultâneas para um jogador novo:

1. A primeira insere o perfil, mas ainda não confirmou a transação.
2. O `ON CONFLICT DO NOTHING` da segunda espera, vê o conflito e não devolve nada.
3. O `SELECT` da segunda usa a "foto" do banco tirada no início da instrução, antes do perfil existir, e também não encontra nada.

Resultado: `rows[0]` fica `undefined`, a API quebra e o app recebe 502.

Hoje é improvável, porque o app chama `/api/me` uma vez ao entrar, mas um retry ou
duas abas bastam para acontecer. O `lockProfile()` não tem o problema: o `DO UPDATE`
espera a outra transação e sempre devolve a linha confirmada.

**Recomendação:** usar no `loadProfile()` a mesma técnica do `lockProfile()`
(`ON CONFLICT DO UPDATE ... RETURNING`), ou repetir o `SELECT` quando vier vazio.
Cobrir com teste de integração (R-12).

---

## 🟡 Performance

### R-04 · Instrumentar cada etapa
**Classificação:** 💡 Melhoria barata, mais um 🐞 encontrado na análise. **Est.:** S.

**Achado (problema real):** o pool do `pg` fecha conexões paradas há mais de 10 segundos
(padrão de `idleTimeoutMillis`). Como uma conexão nova custa ~440 ms, quase todo check-in
feito depois de alguns segundos sem usar o app paga esse tempo antes de começar.
Provavelmente é a maior causa da lentidão percebida.

**Recomendação:**
- Ajustar o pool: `idleTimeoutMillis` maior, ou manter uma conexão aberta.
- Instrumentar com o header `Server-Timing` (ou log por etapa): auth, conexão e cada consulta.
- Fazer antes das outras otimizações de performance, para decidir com dados.

### R-05 · Validar o JWT localmente (JWKS)
**Classificação:** 💡 Melhoria recomendada. **Est.:** S.

Os tokens do projeto são ES256 com `kid` (chaves assimétricas). Com a biblioteca `jose`
e a chave pública do Supabase em cache (`/auth/v1/.well-known/jwks.json`), a validação
leva microssegundos e elimina ~100–150 ms em toda requisição. E-mail e metadados do
usuário já vêm no token.

**Custo:** um logout ou uma sessão revogada só deixam de valer quando o token expira,
em até 1 hora. Aceitável para o Travel Rats.

É a otimização com melhor custo-benefício depois do pool (R-04).

### R-06 · UPDATE sem efeito no `lockProfile`
**Classificação:** ✅ Decisão intencional · ⏳ mudar seria otimização prematura.

O `ON CONFLICT DO UPDATE` sem mudança real grava uma versão nova da linha a cada check-in.
Como nenhuma coluna indexada muda, o Postgres faz uma atualização barata (HOT). Na latência
não há diferença: continua sendo uma única ida ao banco.

A alternativa (`SELECT ... FOR UPDATE` e, só se o perfil não existir, `INSERT`) teria a
mesma latência e um caminho a mais no código. Reavaliar só com volume muito maior.

### R-07 · Quanto vem da distância entre a API e o banco
**Classificação:** ✅ Esperado em desenvolvimento.

No pior caso, um check-in hoje custa cerca de 800 ms:
~440 ms de conexão nova + ~240 ms de consultas + ~105–150 ms de auth.
Mais de 90% disso é viagem pela rede. Com a API hospedada na mesma região do banco,
cada ida e volta cai para 1–2 ms e o check-in inteiro fica abaixo de 50 ms.

**Recomendação:** em produção, hospedar a API na mesma região do projeto Supabase e
usar o pooler de conexões do Supabase.

---

## 🟡 Loading e experiência

### R-08 · Tirar o loading do `WardrobeProvider`
**Classificação:** 💡 Dívida de design real, sem urgência. **Est.:** S.

O `WardrobeProvider` acumula sessão, simulador da demonstração, chamadas à API, loja e
agora o loading. Um hook `useRequest` (ou um provider próprio de loading) deixaria cada
parte com uma responsabilidade.

**Recomendação:** fazer junto com a persistência da loja, que vai mexer nesse arquivo.

### R-09 · Loading global, local e silencioso
**Classificação:** 💡 Melhoria. **Est.:** incluída em R-08.

Hoje toda requisição bloqueia a tela inteira. Exemplo: quando o check-in volta "já feito",
o app recarrega o progresso e mostra o overlay de novo sem necessidade.

**Recomendação:**
- **Global, bloqueando a tela:** ações do usuário que mudam dados (check-in, reset, compras).
- **Local:** leituras dentro de uma tela (como o histórico, que já é assim).
- **Silencioso:** atualizações em segundo plano.

### R-10 · Atraso de 120 ms e duração mínima de 500 ms
**Classificação:** 💡 Ajuste fino. **Est.:** XS.

Pior caso: uma requisição de ~130 ms mostra o overlay aos 120 ms e o mantém até os 620 ms,
quase meio segundo a mais. Com a latência atual (300–800 ms), quase não faz diferença;
em produção, abaixo de 120 ms, o overlay nem aparece.

**Recomendação:** reduzir a duração mínima para ~300 ms.

### R-11 · Timeouts explícitos
**Classificação:** 🐞 Problema real. **Est.:** S.

- **App:** só o login tem timeout (20 s, em `AuthGate.tsx`). Progresso, check-in, histórico
  e reset (`src/lib/api.ts`) não têm. Uma requisição pendurada deixa o overlay bloqueando
  a tela por tempo indeterminado.
- **API:** o pool do `pg` espera uma conexão para sempre (`connectionTimeoutMillis` é 0
  por padrão) e não há limite por consulta. A chamada ao Supabase Auth já tem 15 s.

**Recomendação:**
- App: timeout de 10–15 s em `src/lib/api.ts`, com mensagem de erro clara.
- API: `connectionTimeoutMillis` e `query_timeout` no pool (ou `statement_timeout` no banco).

---

## 🟡 Testes

### R-12 · Testes de integração com Postgres real
**Classificação:** 🐞 Lacuna real. **Est.:** M.

Hoje existem testes unitários das regras, do check-in com armazenamento em memória e das
rotas com um serviço falso. Os testes contra o banco feitos na refatoração foram manuais,
em transações desfeitas. Nada testa automaticamente o SQL de verdade (incluindo a gravação
com placeholders montados dinamicamente), concorrência, rollback, restrições do banco ou
a corrida do R-03.

Como as estrelas funcionam como moeda, não convém adiar.

**Recomendação:** Postgres local em Docker, com as migrations aplicadas e um `auth.users`
mínimo para as referências, cobrindo:
- [ ] Dois check-ins simultâneos no mesmo lugar: só um passa.
- [ ] Check-ins simultâneos em lugares diferentes da mesma cidade: a medalha sai uma vez só.
- [ ] Dois `/api/me` simultâneos para um jogador novo (hoje quebraria, ver R-03).
- [ ] Falha no meio do check-in: nada é salvo.
- [ ] A soma dos eventos do histórico bate com o perfil.
- [ ] Restrições: check-in duplicado e estrelas negativas são recusados.
