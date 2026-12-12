# Assistant IA du site

Un Cloudflare Worker qui reçoit les questions du site, ajoute les extraits du poly trouvés par le navigateur, et renvoie la réponse de Workers AI en flux.

## Déployer

```
cd worker
npx wrangler login     # une fois : ouvre le navigateur pour se connecter à Cloudflare
npx wrangler deploy    # affiche l'adresse : https://calcul-sto-ia.<ton-sous-domaine>.workers.dev
```

Colle ensuite cette adresse dans `index.html` :

```html
<meta name="ia-endpoint" content="https://calcul-sto-ia.<ton-sous-domaine>.workers.dev">
```

Si le champ est vide, l'assistant est masqué.

## Réglages

- Modèle : `MODEL` dans `src/index.js`. Tu peux aussi le remplacer par une variable `MODEL` dans `wrangler.toml`.
- Origines autorisées : `ALLOWED_ORIGINS` dans `wrangler.toml`.
- Limite : 12 questions par minute et par adresse IP (`[[ratelimits]]`).
- Coût : l'allocation gratuite quotidienne de Workers AI. Une fois l'allocation épuisée, l'assistant affiche « quota du jour atteint » jusqu'au lendemain.

## Tester en local sans Cloudflare

Dans la console du navigateur, sur le site : `localStorage.setItem("sto-ia-url","http://127.0.0.1:8787")`. Retire cette clé ensuite.
