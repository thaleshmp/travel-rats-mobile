# Leituras da API do Travel Rats

Para desenvolvimento local na web, defina `EXPO_PUBLIC_API_URL=http://localhost:3000` em `.env.local` e reinicie o Expo. Em aparelho físico use o endereço da máquina da API acessível na rede local. Essa variável é pública e contém apenas a URL base da API Express, sem o sufixo `/api`.

O cliente em `src/lib/api.ts` oferece duas leituras opcionais. As telas ainda usam os dados de demonstração.

| Método | Rota | Resposta esperada em JSON |
| --- | --- | --- |
| `createApi().health()` | GET /health | `{"status":"ok"}` confirma que o servidor responde. A rota não consulta o banco. |
| `createApi().listSpots(accessToken)` | GET /api/spots | Lista de objetos com `id` e `name` em texto e `description` em texto ou nula. Campos adicionais são descartados. |

Ambos aceitam um AbortSignal e rejeitam a chamada em caso de falha HTTP, de rede ou de formato. Uma lista vazia é válida. O mapa por proximidade ainda precisa de coordenadas e do progresso individual, ausentes no contrato atual.

## Login por código

Inicie a API com `npm run dev` no repositório api. A tela de login web usa localhost:3000 por padrão em desenvolvimento. Para o celular, configure EXPO_PUBLIC_API_URL no .env.local do mobile e reinicie o Expo. Use HTTPS fora do desenvolvimento local.

No Supabase Auth, inclua `{{ .Token }}` no corpo do modelo Magic Link para mostrar o código numérico. Confira também o modelo de confirmação de cadastro. Para testar, use uma caixa de e-mail autorizada pelo projeto. Entre, feche e reabra o app, depois saia e confirme que o conteúdo fica protegido.

As chamadas POST usam JSON em /api/auth. request recebe email e retorna 204. verify recebe email e code. refresh recebe refreshToken. Ambas devolvem accessToken, refreshToken e expiresIn em segundos. logout usa Authorization Bearer e encerra a sessão atual. /api/spots e /api/checkin exigem o mesmo cabeçalho. A API obtém a identidade pelo Supabase Auth.

O celular guarda apenas o token de renovação no SecureStore. Na web a sessão dura na aba. As visitas, roupas e pontos continuam simulados.
