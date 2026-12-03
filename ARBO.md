nuit-info-musee/
├── app.py                  [1] démarre Flask, branche les fichiers de routes, page 404
├── db.py                   [1] connexion SQLite et création des tables
├── seed.py                 [5] remplit la base : salles et objets du musée (2006 à 2046)
├── ia.py                   [2] appeler_ia(prompt) avec mode secours si l'IA tombe
├── requirements.txt        [1] flask, requests, python-dotenv
├── .env                    [2] clé API (jamais sur GitHub)
├── .gitignore              [1] .env, *.db, __pycache__
├── README.md               [5] comment lancer le projet et lien de la démo
│
├── routes/                 une personne = un fichier
│   ├── musee.py            [1] /, /salle/<id>, /objet/<id>
│   ├── copilote.py         [2] /api/copilote, /comment-ca-marche, /detective, /api/detective
│   └── casino.py           [3] /casino, /api/jetons, /api/roue
│
├── templates/
│   ├── base.html           [1] menu, pied de page, inclut la mascotte (seul le n°1 le modifie)
│   ├── _mascotte.html      [4] morceau inclus dans base.html
│   ├── accueil.html        [1] avec la présentation du copilote (exigée par le défi)
│   ├── salle.html          [1]
│   ├── objet.html          [5]
│   ├── copilote.html       [2] zone de chat du copilote
│   ├── comment_ca_marche.html  [2] modèle, données envoyées, nombre d'appels, limites
│   ├── detective.html      [2]
│   ├── casino.html         [3]
│   └── 404.html            [5] thématisée casino (bonus)
│
├── static/
│   ├── css/
│   │   ├── style.css       [5] ambiance générale
│   │   ├── mascotte.css    [4]
│   │   └── casino.css      [3]
│   ├── js/
│   │   ├── copilote.js     [2] fetch vers /api/copilote
│   │   ├── casino.js       [3] roue, cartes, jetons
│   │   └── mascotte.js     [4] réactions, curseur de fréquence, localStorage
│   ├── img/                [5] images du musée, mascotte
│   └── sons/               [3] sons du casino (bonus)
│
└── tests/
    └── requetes_jury.md    [5] les 3 requêtes de test du copilote, dont une requête piège