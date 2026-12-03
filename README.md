# Système casino intégrable

Moteur de tirage configurable, API Flask, widget autonome et Conservateur IA. Les jetons sont fictifs : aucun argent réel ni pari monétaire.

## Démo locale en trois commandes

Dans PowerShell, à la racine du dépôt :

```powershell
python -m pip install -r requirements.txt
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
python -m flask --app app run
```

Ouvre <http://127.0.0.1:5000>. Sans `ANTHROPIC_API_KEY`, les récits et le quiz utilisent leurs textes locaux. La clé Anthropic reste uniquement côté serveur. Remplace la `SECRET_KEY` de démonstration avant tout déploiement.

## Intégration dans le jeu 3D en cinq étapes

1. Copie le dossier `casino/`, les deux assets `static/casino-widget.*` et les dépendances dans le serveur Flask du jeu.
2. Importe et enregistre le blueprint : `from casino import casino_bp` puis `app.register_blueprint(casino_bp, url_prefix="/api/casino")`.
3. Configure `SECRET_KEY` et `CASINO_CORS_ORIGINS` avec l’origine exacte du jeu ; en HTTPS inter-domaines, configure aussi `SESSION_COOKIE_SAMESITE=None` et `SESSION_COOKIE_SECURE=true`.
4. Charge `/static/casino-widget.css` et `/static/casino-widget.js`, puis monte le composant : `CasinoWidget.mount("#element", { apiBase: "/api/casino" })`.
5. Récompense un événement confirmé par le jeu avec `POST /api/casino/reward` et `{"event":"salle_visitee","event_id":"salle-01"}` ; réutiliser le même identifiant ne crédite pas deux fois.

Sans interface, initialise le client avec `CasinoWidget.configure({ apiBase: "/api/casino" })`, puis appelle `await CasinoWidget.getState()` ou `await CasinoWidget.spin(5)`. Les réponses de ces méthodes restent des données JSON que le jeu peut afficher à sa façon. `PlayerState.to_dict()` et `PlayerState.from_dict()` permettent de remplacer le stockage de session par une base de données.

## API

- `GET /api/casino/config` : symboles publics, mise maximale et nombre de fragments par carte.
- `GET /api/casino/state` : `{ "tokens": 100, "fragments": 0, "collection": {} }`.
- `POST /api/casino/spin` : `{ "mise": 5 }` ; renvoie les rouleaux, le gain brut, les cartes débloquées et le nouvel état. La mise est débitée côté serveur.
- `POST /api/casino/reward` : `{ "event": "quiz_reussi", "event_id": "quiz-42" }` ; événement et plafond configurés dans `casino/config.json`.
- `POST /api/casino/conservateur` : `{"action":"histoire","card_id":"pansement-vivant","niveau":"enfant"}`, `{"action":"question"}` ou `{"action":"reponse","question_id":"…","reponse":true}`. La bonne réponse est conservée et vérifiée côté serveur.
- `POST /api/casino/easter-egg` : bonus Konami, accordé une seule fois par session.

Un triple 7 déclenche également le bonus secret. Le son reste coupé par défaut ; le widget propose un avatar du Conservateur, et ses animations respectent `prefers-reduced-motion`.

Les erreurs ont la forme `{"error":{"code":"insufficient_tokens","message":"…"}}` et utilisent des codes HTTP `400`, `404`, `409` ou `413`. Les mises non entières, booléennes, négatives, supérieures au solde ou au plafond sont rejetées.

`casino/config.json` définit les identifiants et libellés des symboles, leurs poids, multiplicateurs et raretés, le catalogue de cartes, les jetons de départ, les récompenses et le bonus secret. Le widget récupère les libellés via `/config` et n’impose aucun thème au jeu hôte.

## Tests

```powershell
python -m pytest -q
```
