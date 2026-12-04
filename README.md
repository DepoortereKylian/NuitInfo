# Musée Virtuel 2006–2046 — Les Archives de Demain

Projet réalisé par une partie de l'équipe **« Les Redoublants »** dans le cadre de la **Nuit de l'Info**.

> *« Le futur a déjà eu lieu. Vous êtes en retard. »*
> Vous consultez cette archive depuis le point Y, alors que tout ce qui s'y trouve a été scellé au point X.

---

## Présentation du projet

**Les Archives de Demain** est un musée virtuel interactif retraçant quarante ans d'innovations et de bascules majeures, mêlant **archives historiques (2006–2026)** et **prospective décalée (2027–2046)**.

Le musée s'articule autour de **6 rotondes thématiques en 3D CSS** regroupant **30 œuvres illustrées en SVG** :

| N° | Salle | Œuvres |
|----|-------|--------|
| 01 | **Chimie & Biotechnologie** | 6 œuvres (CRISPR-Cas9, vaccin à ARN, clonage, mutations humaines…) |
| 02 | **Énergies & Transition** | 4 œuvres (photovoltaïque, LED bleues, Powerwall, voiture à kryptonite) |
| 03 | **Espace & Conquête cosmique** | 7 œuvres (Kepler, Curiosity, James-Webb, colonie lunaire, distorsion…) |
| 04 | **Géopolitique & Pouvoir** | 4 œuvres (prospective satirique 2027–2046) |
| 05 | **Informatique & Intelligence artificielle** | 5 œuvres (Bitcoin, AlphaGo, ChatGPT, biométrie…) |
| 06 | **Mécanique & Physique** | 4 œuvres (LHC, Tesla Roadster, TERAFAB, record à 600 km/h) |

### Fonctionnalités
- **Rotonde 3D interactive** : rotation fluide pilotée par le défilement (`scroll-snap`) ou les touches clavier (`←` / `→`).
- **Fiches d'œuvres détaillées** : clic sur n'importe quel tableau pour ouvrir sa modale (`<dialog>`) avec auteur, année, domaine, époque, description et navigation précédente/suivante.
- **Ambiance visuelle dédiée par salle** : chaque rotonde possède sa propre palette chromatique via des variables CSS (`data-theme`).
- **Architecture Flask factorisée (DRY)** : toutes les salles et œuvres sont centralisées dans `donnees.py` et rendues à partir d'un unique template Jinja (`salle.html`), d'un seul script (`rotonde.js`) et de deux feuilles de style (`rotonde.css` + `themes.css`).

---

## Prérequis & Dépendances

- **Python 3.10+** (recommandé)
- **Flask** (listé dans `requirements.txt`)
- Aucune dépendance JavaScript ou CSS externe : le front-end est codé en **HTML5 / CSS3 / JavaScript Vanilla**.

---

## Installation et lancement

1. **Cloner le dépôt** puis se placer dans le dossier du projet :
   ```bash
   git clone <url-du-depot>
   cd NuitInfo
   ```

2. **(Recommandé) Créer et activer un environnement virtuel** :
   ```bash
   python3 -m venv .venv
   source .venv/bin/activate      # Linux / macOS
   # .venv\Scripts\activate       # Windows
   ```

3. **Installer les dépendances** :
   ```bash
   pip install -r requirements.txt
   ```

4. **Lancer le serveur Flask** :
   ```bash
   python3 app.py
   ```

5. Ouvrir ensuite **http://127.0.0.1:5000** dans un navigateur moderne.

---

## Architecture du projet

```text
NuitInfo/
├── app.py                     # Routes Flask (/, /salle/<slug>, /credits)
├── donnees.py                 # Données des 6 salles, des 30 œuvres et de l'équipe
├── requirements.txt           # Dépendances Python (Flask)
├── templates/
│   ├── base.html              # Squelette commun (accueil & crédits)
│   ├── accueil.html           # Page d'accueil et frise des salles
│   ├── credits.html           # Page Crédits (Archive 07)
│   ├── salle.html             # Template unique pour les 6 rotondes 3D
│   └── _nav_salles.html       # Barre de navigation partagée entre les salles
└── static/
    ├── css/
    │   ├── accueil.css        # Styles de l'accueil et de la page Crédits
    │   ├── rotonde.css        # Mise en page 3D, cartels et modale des salles
    │   └── themes.css         # Palettes de couleurs des 6 salles
    ├── js/
    │   └── rotonde.js         # Rotation au scroll, clavier et gestion de la modale
    └── img/                   # Illustrations SVG classées par salle
```

---

## L'équipe — « Les Redoublants »

| N° | Membre | Rôle |
|----|--------|------|
| 01 | **Quefelec Neven** | Conception et réalisation |
| 02 | **Depoortere Kylian** | Recherche et développement |
| 03 | **Broussard Matthieu** | Recherche et réalisation des textes |
| 04 | **Desseneux-Auriol Florient** | Recherche et réalisation d'ajouts non incorporés |
| 05 | **Jusko Nathaniel** | Recherche et développement |

---

## Documentation utilisée

Ressources utilisées durant la Nuit de l'Info pour apprendre et coder en JavaScript :
- [javascript.info](https://javascript.info/)
- [laconsole.dev — Cheatsheet JavaScript](https://laconsole.dev/cheatsheets/javascript)
