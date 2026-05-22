# Compra Clara

Aplicativo mobile-first de lista de compras inteligente, com identidade própria, inspirado em fluxos rápidos de produtividade para supermercado.

## O que está incluído

- App do usuário com listas, edição/exclusão de listas e itens, categorias automáticas, voz, compartilhamento, histórico e modo supermercado.
- Área premium com orçamento mensal, relatórios por categoria, recorrência, código de barras, economia, exportação e WhatsApp.
- Estimativa por IA do valor médio da lista usando busca web por palavras-chave, validação de compatibilidade e fontes Confiança Marília + Pão de Açúcar.
- Painel administrativo com métricas, categorias, status de sync, backup e endpoints.
- Banco local no navegador com seed inicial, sincronização entre abas via `BroadcastChannel` e sincronização por lista compartilhada no Firebase/Firestore.
- Empacotamento Android via Capacitor para rodar sem servidor local.
- Modo claro/escuro com preferência salva no aparelho.

## Privacidade no compartilhamento

O app não envia todas as listas para a família. Apenas a lista que o usuário abre e compartilha entra na nuvem, em `families/{familyId}/sharedLists/{listId}`. As demais listas continuam privadas no aparelho.
- Manifest PWA, service worker, notificações do navegador e fallback offline.
- Especificação de API e modelo de banco para evolução com backend real.

## Como abrir

Abra `index.html` no navegador ou rode o servidor local:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\serve.ps1 -Port 4173
```

Depois acesse `http://127.0.0.1:4173`.

Para Android sem servidor local, siga [docs/ANDROID.md](./docs/ANDROID.md). O app pode ser instalado como PWA hospedado em HTTPS ou empacotado como APK.

## Arquitetura

- `src/db.js`: persistência local, seed, backup e sincronização entre abas.
- `src/api.js`: camada de API usada pela interface.
- `src/cloud-sync.js`: sincronização em tempo real apenas das listas compartilhadas via Firestore.
- `src/app.js`: renderização e fluxos do app.
- `database/schema.sql`: modelo relacional sugerido para produção.
- `api/openapi.json`: contrato REST para listas, produtos, histórico e compartilhamento.

## Próximos passos naturais

- Trocar a persistência local por Supabase, Firebase ou backend próprio.
- Adicionar autenticação real OAuth Google/Apple.
- Conectar notificações push a um serviço web push.
- Integrar scanner de código de barras por câmera.
- Conectar o módulo `src/price-ai.js` a um feed/API real do Confiança para atualizar preços automaticamente.
