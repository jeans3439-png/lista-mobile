# Compra Clara API

O app atual roda sem servidor, mas a interface já consome uma camada de API local em `src/api.js`. Para produção, o contrato REST está em `api/openapi.json`.

## Fluxos principais

- Autenticação: e-mail, Google ou Apple.
- Listas: criar, listar, compartilhar, ativar recorrência e arquivar.
- Itens: adicionar, marcar como comprado, atualizar preço, remover e organizar por categoria.
- Histórico: registrar compra finalizada e comparar preços passados.
- Premium: orçamento mensal, relatórios por categoria, exportação e sugestões de economia.
- IA de preços: estimar o total provável da lista usando fontes como Confiança Marília e Pão de Açúcar.
- Sincronização: eventos em tempo real somente para listas compartilhadas, sem enviar listas privadas.
- Push: registro de assinatura por dispositivo.

## Endpoints essenciais

| Método | Caminho | Uso |
| --- | --- | --- |
| GET | `/lists` | Carregar listas do usuário |
| POST | `/lists` | Criar nova lista |
| PATCH | `/lists/{listId}` | Editar nome ou recorrência da lista |
| DELETE | `/lists/{listId}` | Excluir lista |
| POST | `/lists/{listId}/items` | Adicionar produto |
| PATCH | `/items/{itemId}` | Atualizar comprado, preço ou quantidade |
| POST | `/lists/{listId}/share` | Convidar outra pessoa |
| GET | `/history` | Histórico de compras |
| GET | `/premium/reports/categories` | Relatório por categoria |
| GET | `/market-prices/sources/{sourceId}` | Fonte de preços do supermercado |
| POST | `/market-prices/search` | Pesquisa web por palavras-chave e retorna candidatos de preço |
| POST | `/market-prices/estimate` | Média provável da lista por IA |
| POST | `/notifications/push-subscriptions` | Ativar push |

## Tempo real

Em produção, use WebSocket, Supabase Realtime ou Firebase para publicar eventos por `listId`.

No modelo Firebase atual, cada lista compartilhada fica em:

`families/{familyId}/sharedLists/{listId}`

Listas não compartilhadas permanecem apenas no aparelho do usuário.

Eventos recomendados:

- `list.updated`
- `item.created`
- `item.updated`
- `item.deleted`
- `member.invited`
- `purchase.completed`
- `market_price.synced`
