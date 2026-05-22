# Rodar no Android sem servidor local

O app pode rodar de duas formas sem depender de `localhost`.

## Opção 1: PWA instalado

1. Hospede a pasta do projeto em HTTPS, por exemplo no Firebase Hosting.
2. Acesse a URL no Chrome do Android.
3. Toque em "Adicionar à tela inicial".

Depois da primeira abertura, o service worker mantém o app disponível como instalado. A sincronização familiar depende de internet.

## Opção 2: APK Android

Use Capacitor para empacotar os arquivos web dentro de um app Android.

```powershell
npm install
npm run android:add
npm run android:sync
npm run android:open
```

O script `prepare:android` copia automaticamente `index.html`, `src`, `assets`, manifest e service worker para a pasta `www`, que é a pasta empacotada no APK.

No Android Studio, gere o APK ou AAB em `Build > Generate Signed Bundle / APK`.

## Compartilhamento familiar

Para membros da família editarem juntos:

1. Crie um projeto Firebase.
2. Ative Firestore Database.
3. Ative Authentication com login anônimo.
4. Publique as regras em `firestore.rules`.
5. Copie a configuração web do Firebase.
6. No app, abra `Família` e cole a configuração JSON.
7. Use o mesmo código de família nos aparelhos.

Quando a nuvem está ativa, somente as listas que você compartilhar entram em `sharedLists`. Listas privadas continuam apenas no aparelho.

Para compartilhar uma lista específica:

1. Abra a lista desejada.
2. Toque em `Compartilhar`.
3. Configure a nuvem, se ainda não estiver ativa.
4. Convide a pessoa ou toque em `Ativar nesta lista`.
5. Envie o convite dessa lista.

O outro membro recebe apenas as listas compartilhadas daquele código familiar. Ele pode adicionar, editar, marcar ou excluir itens nessas listas, e os outros aparelhos recebem a alteração em tempo real.
