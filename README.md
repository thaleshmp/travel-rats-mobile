# Travel Rats Mobile — Plano de implementação do MVP

**Status:** plano de trabalho; nenhuma tarefa abaixo é considerada concluída apenas por existir uma tela de demonstração.

## Objetivo

Entregar, para uma cidade inicial (Lisboa), o ciclo completo: entrar no app, abrir um roteiro real, visitar spots, fazer check-in validado, ganhar pontos e concluir a cidade para obter a badge correspondente.

## Como vamos trabalhar

- Implementar uma fatia funcional de cada vez: interface, dados/backend, testes e validação em aparelho.
- Substituir fixtures locais por dados reais gradualmente; não usar estado de demonstração como fonte de verdade.
- Regras que concedem pontos, check-ins ou conquistas devem ser validadas no servidor.
- Avançar de prioridade só quando os critérios de aceite da etapa atual forem atendidos.
- Lisboa é a única cidade necessária para o primeiro beta; escalar para outras cidades não bloqueia o loop principal.

## Estado atual observado

- Home, roteiro, passaporte e lojinha têm telas navegáveis, mas usam dados locais de demonstração.
- O repositório `api` contém um esqueleto Express/Supabase e será a fronteira do produto; ainda não está ligado ao mobile, mas o build da API passa após alinhar o `tsconfig` com TypeScript 7.
- A configuração gerada pela Supabase CLI foi removida. O runner homemade está implementado, mas ainda não há migrations SQL; ele recusa migrar se a pasta estiver vazia.
- O projeto cloud `travel-rats` foi reiniciado pelo usuário para servir de produção; não executei migrations nem alterei o remoto.
- O check-in real ainda não está ligado a GPS nem à API.
- Saldo, inventário e equipamento da lojinha duram apenas a sessão.
- A bandeirinha de Portugal já existe como item de demonstração; seu desbloqueio ainda depende do `demoTravel`, não do progresso real da conta.
- O desenho do passaporte e os dados usados pela lojinha ainda precisam compartilhar uma fonte única para a lista e conclusão das cidades de Portugal.

---

## P0 — Fundação da API e configuração do Supabase

**Objetivo:** estabelecer a API como fronteira do produto e configurar Supabase como primeiro provedor substituível, sem depender da Supabase CLI.

### Tarefas

- [ ] **P0.1 — Reaproveitar e preparar o repositório `api`.** Confirmar o serviço existente, contrato mobile↔API e limites entre rotas, casos de uso e adaptadores.
- [ ] **P0.2 — Confirmar ambientes no Dashboard.** Usar o projeto `travel-rats` reiniciado como produção conforme pedido; criar um projeto descartável de desenvolvimento/teste antes de validar qualquer migration.
- [ ] **P0.3 — Configurar manualmente o projeto Supabase.** PostGIS foi habilitado pelo usuário; rever schemas expostos, RLS e permissões; configurar Auth URLs/provedores quando a etapa de autenticação começar.
- [x] **P0.4 — Implementar runner homemade.** SQL imutável em `api/db/migrations/`; ledger de versão/checksum, lock, transação e confirmação explícita para produção em `api/src/db/migrateCli.ts`. Testes unitários passaram; ainda não há migration SQL e nada foi aplicado remotamente.
- [ ] **P0.5 — Preparar as variáveis de migração.** Definir `MIGRATION_DATABASE_URL` separado da conexão runtime e `MIGRATION_TARGET=production`; escolher Direct Connection ou Session Pooler no Dashboard Connect.
- [ ] **P0.6 — Definir e testar o schema inicial.** Escrever a primeira migration acordada; testar em projeto descartável antes de aplicar ao projeto de produção.
- [ ] **P0.7 — Criar os adaptadores de infraestrutura da API.** Manter SDK/queries/credenciais Supabase somente nos adaptadores e no composition root.
- [ ] **P0.8 — Definir o contrato HTTP e cliente do mobile.** Documentar endpoints/DTOs (OpenAPI ou equivalente); mobile não recebe SDK nem credenciais Supabase.
- [ ] **P0.9 — Configurar verificações.** Testes unitários com fakes; integração das migrations num projeto de desenvolvimento; typecheck/build/test no mobile e API.

### Critérios de aceite

- O mobile só depende da URL e contrato da API; não contém chave, SDK ou tipo de banco Supabase.
- Todas as mudanças de schema estão versionadas e um ambiente de desenvolvimento pode ser reconstruído seguindo a sequência de migrations.
- O runner impede concorrência, registra checksums e não reaplica migrations já executadas.
- Nenhuma credencial de serviço está no Git ou no bundle mobile.
- Typecheck/build e testes do mobile/API passam; migrations foram aplicadas e verificadas num projeto de desenvolvimento, não no projeto de produção.

---

## P1 — Conta, autenticação e onboarding

**Objetivo:** cada viajante ter uma conta e um perfil associado ao seu progresso.

### Tarefas

- [ ] **P1.1 — Criar `profiles` e regras de acesso.** Associar perfil a `auth.users`; incluir nome de exibição e avatar opcional; configurar autorização na API e RLS como defesa em profundidade.
- [ ] **P1.2 — Implementar login por e-mail.** Escolher magic link ou OTP por trás da porta de autenticação e completar o fluxo de entrada/retorno por deep link.
- [ ] **P1.3 — Implementar Apple e Google Sign-In.** Configurar os provedores iniciais sem expor detalhes Supabase ao contrato do mobile.
- [ ] **P1.4 — Persistir e restaurar a sessão.** Definir contrato de sessão/tokens da API, armazenamento seguro compatível com o app e renovação.
- [ ] **P1.5 — Criar onboarding e estados de autenticação.** Welcome, login, completar nome/avatar, carregamento e erros.
- [ ] **P1.6 — Proteger as rotas.** Separar rotas autenticadas e não autenticadas usando o estado de sessão da API; permitir sair da conta.

### Critérios de aceite

- Um usuário novo consegue criar conta, completar o perfil e chegar à home.
- Um usuário existente permanece autenticado após fechar e reabrir o app.
- Logout encerra a sessão e leva às rotas públicas.
- Deep links de autenticação funcionam em iOS e Android.
- Testes verificam que um usuário não consegue ler ou editar o perfil de outra conta.

---

## P2 — Cidade, roteiro e conteúdo de Lisboa

**Objetivo:** substituir as fixtures do roteiro por conteúdo curado vindo do banco.

### Tarefas

- [ ] **P2.1 — Definir o modelo de conteúdo.** Criar migrations versionadas no repo `api` para cidades, spots e roteiro ordenado; incluir coordenadas, copy, peso/obrigatoriedade e raio de check-in.
- [ ] **P2.2 — Habilitar geodados no primeiro adaptador.** Configurar PostGIS e índices espaciais no projeto Supabase.
- [ ] **P2.3 — Criar leitura segura do conteúdo.** Expor endpoints da API para usuários autorizados e bloquear escrita pública; usar RLS/permissões do banco em defesa de profundidade.
- [ ] **P2.4 — Curar e inserir Lisboa.** Preparar cerca de 12–15 spots, verificar coordenadas e copy, e publicar como seed versionado.
- [ ] **P2.5 — Criar camada de consultas no app.** Criar endpoints/DTOs na API e hooks mobile sobre o cliente HTTP; tratar loading, vazio e erro.
- [ ] **P2.6 — Ligar Home e roteiro aos dados reais.** Remover dependência das fixtures em telas de produto; manter a versão simples do caminho como fluxo principal do MVP.
- [ ] **P2.7 — Implementar detalhe do spot e mapa.** Buscar detalhe via API e adicionar o mapa atrás de um componente isolado para permitir substituição futura.

### Critérios de aceite

- Lisboa e todos os spots publicados são carregados do Supabase, sem fallback silencioso para dados de demonstração.
- A ordem e o conteúdo do roteiro são consistentes entre Home, caminho e detalhe.
- O detalhe mostra nome, copy, coordenada/mapa e estado do spot.
- Erros de rede e respostas vazias têm estados visíveis e recuperáveis.
- Usuários autenticados conseguem ler o conteúdo; clientes não conseguem alterá-lo.

---

## P3 — Check-in, pontos e conclusão da cidade

**Objetivo:** entregar o loop principal de viagem, com validação de localização e progresso confiável.

### Tarefas

- [ ] **P3.1 — Decidir e documentar as regras de check-in.** Confirmar raio padrão, variação por spot, tratamento de baixa precisão e regra para spots obrigatórios.
- [ ] **P3.2 — Implementar permissão de localização.** Exibir pré-prompt, solicitar permissão em contexto, e tratar negada/restrita.
- [ ] **P3.3 — Mostrar proximidade no app.** Calcular distância em linha reta e explicar quando o usuário está longe; deixar claro que não é rota a pé.
- [ ] **P3.4 — Criar tabelas de check-in e pontos.** Versionar migrations no repo `api`; impedir duplicidade por usuário/spot.
- [ ] **P3.5 — Criar o caso de uso de check-in na API.** Validar distância usando o adaptador geoespacial Supabase/PostGIS, persistir check-in e pontos de forma transacional e retornar DTO independente do banco.
- [ ] **P3.6 — Criar progresso e badges da cidade.** Conceder badge inicial no primeiro check-in e ouro ao concluir todos os spots obrigatórios.
- [ ] **P3.7 — Conectar o botão de check-in.** Ligar interface ao endpoint da API e apresentar estados de sucesso, fora do raio, já visitado, permissão negada e falha de rede.
- [ ] **P3.8 — Adicionar celebrações e eventos.** Haptics/animação após sucesso; instrumentar eventos do funil depois de definir a ferramenta de analytics.

### Critérios de aceite

- Um check-in dentro do raio é aceito pelo servidor e gera exatamente um registro e os pontos definidos.
- Um check-in fora do raio, duplicado ou sem autorização não gera pontos.
- A última visita obrigatória conclui a cidade e promove a badge para ouro; visitar spots opcionais não é requisito para isso.
- A interface mostra feedback para permissão negada, localização imprecisa, ausência de rede e erros do servidor.
- Testes de banco cobrem limites do raio, duplicidade e conclusão; testes do app cobrem os estados de interface.

---

## P4 — Passaporte, recompensas e lojinha

**Objetivo:** exibir conquistas reais e ligar os itens cosméticos ao progresso da conta.

### Tarefas

- [ ] **P4.1 — Definir a fonte única do progresso por cidade/país.** Remover divergências entre fixtures do passaporte e da lojinha; decidir como mudanças futuras no catálogo afetam conclusão.
- [ ] **P4.2 — Buscar pontos, progresso e badges reais.** Passar a alimentar passaporte e indicadores com dados do backend.
- [ ] **P4.3 — Ligar a bandeirinha de Portugal à conquista real.** Desbloquear somente quando todas as cidades elegíveis do catálogo de Portugal estiverem concluídas; manter o preview separado do resgate/equipamento.
- [ ] **P4.4 — Persistir inventário e equipamento.** Associar itens resgatados e look equipado à conta, sem confiar no cliente para conceder conquistas.
- [ ] **P4.5 — Validar regras e textos da lojinha.** Rever preços, pontos disponíveis, itens bloqueados e mensagens de progresso.

### Critérios de aceite

- Passaporte e lojinha exibem o mesmo progresso que o backend.
- A bandeirinha fica bloqueada antes da conclusão de Portugal e pode ser resgatada/equipada após a conclusão.
- Preview visual não altera o equipamento salvo.
- Resgate e equipamento continuam corretos após sair e entrar na conta novamente.
- Cliente não consegue liberar o item alterando estado local ou enviando progresso inventado.

---

## P5 — Cartão de visita do usuário

**Objetivo:** apresentar um resumo pessoal consistente com as conquistas reais.

### Tarefas

- [ ] **P5.1 — Definir os campos públicos e privados do perfil.** Aplicar minimização de dados e regras RLS apropriadas.
- [ ] **P5.2 — Criar consulta de resumo.** Retornar cidades concluídas, spots visitados, pontos e badges.
- [ ] **P5.3 — Implementar a tela do cartão de visita.** Exibir o perfil próprio e permitir editar nome/avatar, se incluído no beta.
- [ ] **P5.4 — Adicionar entrada de navegação.** Tornar o perfil acessível sem adicionar recursos sociais fora de escopo.

### Critérios de aceite

- Os totais correspondem aos registros reais do usuário.
- O perfil de outro usuário não expõe campos privados.
- Edição de nome/avatar respeita as permissões e mostra erros recuperáveis.

---

## P6 — Preparação e validação do beta fechado

**Objetivo:** tornar o ciclo principal testável por pessoas reais em iOS e Android.

### Tarefas

- [ ] **P6.1 — Revisar permissões e privacidade.** Textos de localização, política publicada e declarações das lojas alinhadas ao comportamento do app.
- [ ] **P6.2 — Configurar monitoramento de erros e analytics.** Acompanhar crashes e o funil de cadastro até conclusão da cidade.
- [ ] **P6.3 — Automatizar o fluxo crítico.** Criar teste E2E de login → roteiro → spot → check-in com localização controlada.
- [ ] **P6.4 — Validar aparelhos reais.** Executar roteiro de QA em iOS e Android, incluindo localização negada, rede instável e sessão expirada.
- [ ] **P6.5 — Preparar builds de beta.** Criar builds de distribuição interna e coletar feedback de um grupo pequeno.

### Critérios de aceite

- Um usuário de teste completa o fluxo inteiro sem crash nos dois sistemas.
- O fluxo principal tem monitoramento e erros acionáveis.
- Permissões, política de privacidade e declarações de loja refletem os dados realmente coletados.
- Builds internos podem ser instalados e atualizados pelos testers.

---

## Fora da primeira entrega

- Fotos e comentários nos spots.
- Check-ins offline com sincronização posterior.
- Roteiros próprios e colaboração.
- Premium, compras reais e limites pagos.
- Amigos, feed social e check-ins patrocinados.
- Múltiplas cidades no lançamento; Lisboa é o único conteúdo obrigatório para validar o MVP.
- Caminho sinuoso/3D — manter como evolução visual depois de validar o loop simples.

## Regra de conclusão de uma prioridade

Uma prioridade só passa para “concluída” quando as tarefas necessárias estão implementadas, os critérios de aceite foram verificados, os testes relevantes passam e o fluxo foi conferido em aparelho quando envolver comportamento nativo. Marcar as caixas deste documento durante a execução, não antecipadamente.
