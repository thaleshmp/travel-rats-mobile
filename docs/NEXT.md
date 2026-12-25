# Próxima ação

**Loja e guarda-roupa implementados.** Revisar `src/features/shop/ShopScreen.tsx`
e as regras em `src/features/shop/catalog.ts`. A demonstração compartilha saldo e
itens equipados com a home durante a sessão. Próximo passo: validar preços,
critérios de conquistas e persistência da conta antes de integrar compras e
check-ins reais. Testar o fluxo em aparelhos iOS/Android.

**Passaporte:** o álbum horizontal mostra apenas cidades com check-ins.
A rota `/passaporte/lista` (`src/features/passport/PassportScreen.tsx`) mostra
todas as cidades e seus lugares, mesmo sem visitas.

**Sons de conquista — pausado:** a primeira versão não agradou e foi desligada.
A infraestrutura ficou pronta, mas sem uso (nada é carregado no app):
`expo-audio` instalado, `src/lib/sounds.ts` (hook `useAchievementSounds`),
`assets/sounds/*.wav` e o gerador `scripts/generate-sounds.py` (`npm run sounds`).
Para retomar: escolher/criar novos sons e chamar `play()` em
`src/features/itinerary/CheckInReward.tsx` (carimbo, medalha, nível, item).
Feedback até aqui: a 1ª versão estava alta e "8-bit"; a 2ª (kalimba, mais baixa)
também não convenceu. Procurar algo mais sutil e leve.

**Progresso real (Supabase):** perfil e check-ins agora são salvos na conta.
- Banco: `api/db/migrations/000001_initial_schema.sql` (tabelas, RLS e as funções
  `ensure_profile`, `check_in`, `reset_my_progress`) e `000002_seed_destinations.sql`
  (gerado por `mobile/scripts/generate-seed.cjs`). Aplicadas com `npm run db:migrate -- --target development`.
- API: `GET /api/me`, `POST /api/checkins`, `DELETE /api/me/progress` (só fora de produção).
  A API usa o token do usuário; estrelas, XP, nível e medalhas são calculados no banco.
- App: `WardrobeProvider` carrega `/api/me` ao entrar. Simulador → Sessão alterna
  entre "Minha conta" e "Demonstração" e permite zerar o progresso da conta.
- Ainda local: compras da loja e itens equipados (somem ao recarregar), selos que não
  são "Tour completed", e a localização (simulada). Próximo: persistir loja/guarda-roupa e GPS real.
- Nome do perfil vem do e-mail; ajuste `profiles.display_name` no Supabase se quiser.

> ⚠️ Fase 0 ainda pendente: blocos no calendário, testemunha, critério de parada.

---

<!--
Última coisa de toda sessão: substituir o texto acima pela próxima ação concreta.
Com nome de arquivo. Assim:

  ✅ "terminar o onPressOut do Button em src/components/Button.tsx — falta o
      withTiming da subida"
  ❌ "mexer no design system"

Se você parou travado num erro, escreva o erro aqui também.
-->

## Critério de parada

<!-- Escreva agora, com a cabeça fria. Um número e uma data.
     Ex.: "se na semana 20 eu tiver menos de 30 usuários ativos, eu paro e reavalio" -->

_(a preencher na Fase 0)_

## Blocos da semana

<!-- Os dias e horários que você marcou no calendário. -->

_(a preencher na Fase 0)_

## Reminders

- Trocar o conceito de 'lojinha' por 'duty free'
