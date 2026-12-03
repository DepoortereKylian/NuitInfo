# Musée des réussites de l’Humanité

Une visite interactive des inventions fictives de 2006 à 2046. La Salle des Tirages transforme le hasard en découverte de cartes : les jetons sont fictifs et aucun argent réel n’est utilisé.

## Lancer la démo en trois commandes

```powershell
python -m pip install -r requirements.txt
Copy-Item .env.example .env
python -m flask --app app run
```

Ouvre ensuite <http://127.0.0.1:5000>. Sans clé Anthropic, le Conservateur utilise ses réponses locales et toutes les pages restent démontrables. Pour activer Claude, ajoute une clé personnelle dans `.env` à `ANTHROPIC_API_KEY`. Ne partage et ne commite jamais ce fichier.

En production, remplace aussi `SECRET_KEY` par une valeur secrète aléatoire. La valeur fournie sert uniquement au développement local.

## Tester

```powershell
python -m pytest -q
```

## Parcours

- Accueil et quatre salles : Santé, Énergie & Climat, Espace, IA & Société.
- Les visites et la lecture des fiches donnent des jetons une seule fois par session.
- La Salle des Tirages débite une mise côté serveur. Un alignement débloque une carte ; un tirage manqué donne un fragment. Cinq fragments deviennent une carte commune.
- Le mini-jeu du Conservateur récompense une bonne réponse. Les appels IA sont limités à des niveaux, cartes et centres d’intérêt validés ; l’échec ou l’absence de clé active le mode local.
- Ma collection montre les cartes découvertes, les silhouettes restantes, les raretés et la progression des salles.
- Le Konami code déclenche une pluie de jetons et la carte secrète « Souvenir effacé ».

L’état de jeu est stocké dans une session serveur locale. Les données d’inventions du futur de ce prototype sont fictives.

## Accessibilité

Le site propose un lien d’évitement, une navigation au clavier, des annonces pour les mises à jour, les états de chargement, un mode accessible (contraste renforcé, texte agrandi, animations et sons coupés) et un mode dyslexie. Les sons sont désactivés par défaut. Les animations respectent également `prefers-reduced-motion`.
