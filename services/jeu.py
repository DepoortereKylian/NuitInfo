import random

from flask import session

from museum.data import INVENTIONS_PAR_ID, inventions_visibles


JETONS_DEPART = 100
FRAGMENTS_PAR_CARTE = 5
SYMBOLES = {
    "7": {"emoji": "7️⃣", "poids": 1, "multiplicateur": 20, "nom": "Légendaire"},
    "diamant": {"emoji": "💎", "poids": 2, "multiplicateur": 10, "nom": "Épique"},
    "etoile": {"emoji": "⭐", "poids": 3, "multiplicateur": 5, "nom": "Rare"},
    "cloche": {"emoji": "🔔", "poids": 4, "multiplicateur": 3, "nom": "Santé", "salle": "sante"},
    "terre": {"emoji": "🌍", "poids": 5, "multiplicateur": 2, "nom": "Énergie & Climat", "salle": "energie-climat"},
    "BAR": {"emoji": "🏛️", "poids": 5, "multiplicateur": 1, "nom": "Musée"},
}
RARETE_PAR_MULTIPLICATEUR = {
    20: "legendaire",
    10: "epique",
    5: "rare",
    3: "rare",
    2: "commune",
    1: "commune",
}


def initialiser_session():
    """Crée l'état de jeu du visiteur lors de sa première page."""
    valeurs_initiales = {
        "jetons": JETONS_DEPART,
        "collection": {},
        "fragments": 0,
        "salles_visitees": [],
        "fiches_lues": [],
        "quiz_reussis": [],
        "secret_debloque": False,
    }
    for cle, valeur in valeurs_initiales.items():
        session.setdefault(cle, valeur)


def tirer_symbole(rng=None):
    rng = rng or random
    symboles = list(SYMBOLES)
    poids = [SYMBOLES[symbole]["poids"] for symbole in symboles]
    return rng.choices(symboles, weights=poids, k=1)[0]


def calculer_gain(mise, rouleaux):
    valider_mise(mise)
    if not isinstance(rouleaux, (list, tuple)) or len(rouleaux) != 3:
        raise ValueError("Un tirage doit contenir exactement trois symboles.")
    if any(symbole not in SYMBOLES for symbole in rouleaux):
        raise ValueError("Symbole de tirage inconnu.")
    if len(set(rouleaux)) != 1:
        return 0
    symbole = rouleaux[0]
    return mise * SYMBOLES[symbole]["multiplicateur"]


def valider_mise(mise, solde=None):
    if isinstance(mise, bool) or not isinstance(mise, int):
        raise ValueError("La mise doit être un nombre entier.")
    if mise <= 0:
        raise ValueError("La mise doit être supérieure à zéro.")
    if solde is not None and mise > solde:
        raise ValueError("La mise ne peut pas dépasser votre solde.")


def _choisir_carte(rarete, salle=None, rng=None):
    rng = rng or random
    cartes = [
        invention
        for invention in inventions_visibles()
        if invention["rarete"] == rarete and (salle is None or invention["salle"] == salle)
    ]
    if not cartes and salle is not None:
        return _choisir_carte(rarete, rng=rng)
    if not cartes:
        raise RuntimeError(f"Aucune invention disponible pour la rareté {rarete}.")
    return rng.choice(cartes)


def _ajouter_carte(invention):
    collection = dict(session.get("collection", {}))
    collection[invention["id"]] = collection.get(invention["id"], 0) + 1
    session["collection"] = collection
    return invention


def jouer_tour(mise, rng=None):
    initialiser_session()
    solde = session["jetons"]
    valider_mise(mise, solde)
    rng = rng or random
    rouleaux = [tirer_symbole(rng) for _ in range(3)]
    gain = calculer_gain(mise, rouleaux)
    session["jetons"] = solde - mise + gain
    carte = None
    fragments = session["fragments"]

    if gain:
        rarete = RARETE_PAR_MULTIPLICATEUR[SYMBOLES[rouleaux[0]]["multiplicateur"]]
        salle = SYMBOLES[rouleaux[0]].get("salle")
        carte = _ajouter_carte(_choisir_carte(rarete, salle=salle, rng=rng))
    else:
        fragments += 1
        if fragments >= FRAGMENTS_PAR_CARTE:
            fragments -= FRAGMENTS_PAR_CARTE
            carte = _ajouter_carte(_choisir_carte("commune", rng=rng))
        session["fragments"] = fragments

    return {
        "rouleaux": rouleaux,
        "gain": gain,
        "solde": session["jetons"],
        "fragments": session["fragments"],
        "carte": carte,
    }


def recompenser_visite(salle_id, montant=10):
    deja_visitees = list(session.get("salles_visitees", []))
    if salle_id in deja_visitees:
        return 0
    deja_visitees.append(salle_id)
    session["salles_visitees"] = deja_visitees
    session["jetons"] += montant
    return montant


def recompenser_lecture(invention_id, montant=2):
    deja_lues = list(session.get("fiches_lues", []))
    if invention_id in deja_lues:
        return 0
    deja_lues.append(invention_id)
    session["fiches_lues"] = deja_lues
    session["jetons"] += montant
    return montant


def debloquer_secret():
    if session.get("secret_debloque"):
        return None
    session["secret_debloque"] = True
    session["jetons"] += 77
    invention = INVENTIONS_PAR_ID["souvenir-efface"]
    _ajouter_carte(invention)
    return invention
