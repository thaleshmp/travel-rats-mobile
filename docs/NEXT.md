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

**Progresso real (Supabase):** perfil, check-ins e histórico ficam salvos na conta.
- Regras do jogo na API, em TypeScript: `api/src/domain/progression.ts` (regras),
  `api/src/services/progressService.ts` (check-in passo a passo) e
  `api/src/adapters/postgres/progressStore.ts` (SQL). A API fala com o Postgres via `pg`.
- Banco: só tabelas, restrições e o helper `dev.reset_player_progress`. Ver `api/db/migrations/README.md`.
- API: `GET /api/me`, `POST /api/checkins`, `GET /api/me/history`, `DELETE /api/me/progress` (fora de produção).
- App: Simulador → Sessão alterna "Minha conta" e "Demonstração"; Simulador → Histórico mostra o log.
- Ainda local: loja e guarda-roupa, selos que não são "Tour completed" e a localização (simulada).
- Supabase gratuito pausa projetos parados; se o login falhar com "Não foi possível concluir o pedido", conferir no painel.

**Revisão técnica pendente:** `docs/revisao-tecnica-progresso.md` lista os pontos de
melhoria da refatoração do progresso, com avaliação e ordem sugerida
(corrida no `loadProfile`, timeouts, pool/instrumentação, JWKS, testes com Postgres real…).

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
