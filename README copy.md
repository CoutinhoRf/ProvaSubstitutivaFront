# Frontend Gerencia

React + Vite com login Auth0 para consultar e registrar gerenciamentos.

## Executar

1. Instale as dependências com `npm install`.
2. Copie `.env.example` para `.env.local`.
3. Preencha `VITE_AUTH0_AUDIENCE` com o **API Identifier da API Spring**, igual ao audience validado pelo backend. A audience da Auth0 Management API (`/api/v2/`) não serve para essa API.
4. Ajuste domínio/client ID se necessário. No aplicativo SPA do Auth0, adicione a origem do frontend (por padrão `http://localhost:5173`) em Allowed Callback URLs, Allowed Logout URLs e Allowed Web Origins.
5. Em desenvolvimento, o frontend usa `http://localhost:8080/gerencias`. Em produção, usa `/api/gerencias`, que a Vercel encaminha ao backend. Ajuste `VITE_API_URL` e `VITE_GERENCIAS_PATH` se o backend usar outro endereço ou caminho.
6. Execute `npm run dev`. Reinicie o Vite após mudar variáveis.

O backend precisa permitir a origem do frontend no CORS, incluindo o header Authorization e métodos GET, POST e OPTIONS, e validar o access token da API. As variáveis VITE_* são públicas: não configure client secrets nelas.

## Contrato da API

- GET /gerencias retorna um array ou uma página Spring com array em `content`.
- POST /gerencias registra a sprint criada na aba **Registrar sprint**. Após sucesso, a interface volta à lista e recarrega os registros. Aceita resposta sem corpo.
- Ambas as requisições enviam Authorization: Bearer com token obtido pelo SDK Auth0 antes de cada operação.

Exemplo de corpo do POST:

```json
{
  "titulo": "Melhorar o fluxo de reservas",
  "prioridade": "ALTA",
  "avliadoEmail": "avaliado@insper.edu.br",
  "descricao": "Validar e simplificar a confirmação da reserva.",
  "dataGerenciação": "2026-11-25"
}
```

O backend gera o ID e o frontend o exibe na lista. Os nomes `avliadoEmail` e `dataGerenciação` seguem o modelo Spring. A data é enviada como YYYY-MM-DD (LocalDate). O campo `prioridade` recebe um valor do enum Spring, `BAIXA`, `MEDIA` ou `ALTA`.

## Verificar

Execute `npm run lint` e `npm run build`.
