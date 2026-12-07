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

L'app tourne sur <http://localhost:4321>.

## Configuration

- **En local (`pnpm dev`)** : le front appelle `/api`, qui est relayé côté serveur par Vite vers le Space Hugging Face (`https://electrolynx-sparkslyse-320m.hf.space`) en ajoutant le token `TOKEN-HUGGING_FACE_API_KEY` (lu depuis `.env` / `.env.local`). Le token n'est jamais exposé dans le navigateur.
- **En production (GitHub Pages)** : `PUBLIC_CHAT_API_URL` indique l'URL du proxy (ex. votre Cloudflare Worker). S'il n'est pas défini, l'app appelle directement `https://electrolynx-sparkslyse-320m.hf.space`.

Le client utilise le protocole Gradio en 2 étapes :
1. `POST /gradio_api/call/generate` avec `{"data": ["<prompt>", 128, 0.5, 0.9, 1.15]}` renvoie `{"event_id": "..."}`.
2. `GET /gradio_api/call/generate/{event_id}` lit le flux SSE jusqu'à `event: complete` (réponse dans `data[0]`) ou `event: error`.

## Proxy Cloudflare Worker (`worker/`)

Pour garder le token Hugging Face secret tout en gardant le front sur GitHub Pages, un Worker Cloudflare prêt à déployer est fourni dans `worker/` :

```sh
cd worker
pnpm install
npx wrangler secret put HF_TOKEN
npx wrangler deploy
```

Une fois déployé (ex. `https://sparkslyse-api.<compte>.workers.dev`), ajoutez la variable de dépôt GitHub **Settings > Secrets and variables > Actions > Variables** :
- `PUBLIC_CHAT_API_URL` = l'URL de votre Worker.

## Déploiement

Le workflow `.github/workflows/deploy.yml` publie l'app sur GitHub Pages à chaque push sur `main`. Dans les réglages du dépôt, réglez **Pages > Source** sur **GitHub Actions**. L'app sera servie sur `https://sparkslyse-community.github.io/chat/`.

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
