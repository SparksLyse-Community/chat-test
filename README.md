# chat
# **Merci de ne pas l'utiliser ceci est en cours de construction**

L'interface de chat de SparksLyse AI, le modèle de langue open source de la [SparksLyse Community](https://github.com/SparksLyse-Community). L'ergonomie s'inspire de [LibreChat](https://github.com/LibreChat-AI/LibreChat/). Le site est construit avec [Astro](https://astro.build) : le chat tourne dans un îlot React, et les icônes viennent de [Papicons](https://github.com/PapillonApp/papicons).

## Fonctionnalités

- Réponses en streaming, avec un bouton pour arrêter la génération.
- Conversations enregistrées dans le navigateur (IndexedDB) : recherche, renommage, suppression.
- Rendu Markdown, coloration du code et bouton copier.
- Régénérer la dernière réponse, modifier un message et le renvoyer.
- Jauge de contexte. SparksLyse-336M lit 512 tokens : l'app réserve 160 tokens à la réponse et n'envoie que les messages récents qui tiennent dans le reste.
- Paramètres : thème (système, clair, sombre), langue (français, anglais), export des conversations en JSON, suppression de toutes les conversations.
- Fenêtre « À propos » avec les modèles et les liens de la communauté.

## Lancer en local

Il vous faut Node.js 22.22 ou plus récent, et pnpm.

```sh
pnpm install
pnpm dev
```

L'app tourne sur <http://localhost:4321>. Gardez ce port : le backend `chat.php` n'accepte que cette origine en local.

## Configuration

`PUBLIC_CHAT_API_URL` indique l'endpoint de chat. Par défaut, l'app appelle `https://marvideo.fr/lyseai-api/chat.php` (dépôt [api-webhooks](https://github.com/SparksLyse-Community/api-webhooks)). Pour en changer, copiez `.env.example` vers `.env.local` et modifiez l'URL.

L'endpoint reçoit `POST {"messages": [{"role", "content"}], "stream": true}` et répond en SSE au format OpenAI : `data: {"choices":[{"delta":{"content":"…"}}]}`, puis `data: [DONE]`. Il signale une erreur par `data: {"error":"…"}`.

## Déploiement

Le workflow `.github/workflows/deploy.yml` publie l'app sur GitHub Pages à chaque push sur `main`. Dans les réglages du dépôt, réglez **Pages > Source** sur **GitHub Actions**. L'app sera servie sur `https://sparkslyse-community.github.io/chat/`, une origine déjà autorisée par `chat.php`.

## Structure

```text
src/
├── pages/index.astro       page unique, monte l'îlot React
├── layouts/Base.astro      <head>, thème appliqué avant le rendu
├── components/ChatApp.tsx  application de chat (îlot React)
├── components/             barre latérale, messages, saisie, Paramètres, « À propos »
├── api/chat.ts             client SSE
├── lib/context.ts          choix des messages envoyés selon le budget de tokens
├── lib/store.ts            stockage IndexedDB
├── lib/theme.ts            préférence de thème
├── lib/useChat.ts          état des conversations et du streaming
├── config.ts               URL de l'API, modèles, liens
└── i18n.tsx                textes FR / EN
```

## Licence

Apache 2.0
