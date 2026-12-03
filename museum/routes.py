import random
from collections import Counter

from flask import abort, jsonify, redirect, render_template, request, session, url_for

from museum import bp
from museum.data import (
    INVENTIONS_PAR_ID,
    INTERETS_AUTORISES,
    SALLES,
    SALLES_PAR_ID,
    inventions_visibles,
)
from services.ia import (
    creer_question,
    proposer_visite,
    raconter_carte,
    valider_interets,
    valider_niveau,
    verifier_reponse_question,
)
from services.jeu import (
    SYMBOLES,
    debloquer_secret,
    jouer_tour,
    recompenser_lecture,
    recompenser_visite,
)


RARETES = {
    "commune": "Commune",
    "rare": "Rare",
    "epique": "Épique",
    "legendaire": "Légendaire",
}


@bp.get("/")
def accueil():
    return render_template("index.html", salles=SALLES)


@bp.get("/salles")
def liste_salles():
    return render_template("salles.html", salles=SALLES)


@bp.get("/salles/<salle_id>")
def salle(salle_id):
    contenu = SALLES_PAR_ID.get(salle_id)
    if contenu is None:
        abort(404)
    recompense = recompenser_visite(salle_id)
    inventions = [item for item in inventions_visibles() if item["salle"] == salle_id]
    return render_template(
        "salle.html",
        salle=contenu,
        inventions=inventions,
        recompense=recompense,
    )


@bp.get("/inventions/<invention_id>")
def fiche_invention(invention_id):
    invention = INVENTIONS_PAR_ID.get(invention_id)
    if invention is None:
        abort(404)
    if invention.get("secret") and invention_id not in session["collection"]:
        abort(404)
    recompense = recompenser_lecture(invention_id)
    return render_template("invention.html", invention=invention, recompense=recompense)


@bp.get("/salle-des-tirages")
def salle_des_tirages():
    repliques = [
        "Les fragments aussi racontent une histoire : cinq deviennent une carte.",
        "La curiosité est le meilleur pari. Les jetons, eux, sont fictifs.",
        "Chaque invention est une réussite collective à découvrir.",
    ]
    return render_template(
        "tirages.html",
        symboles=SYMBOLES,
        replique=random.choice(repliques),
    )


@bp.get("/ma-collection")
def ma_collection():
    comptes = Counter(session["collection"])
    cartes = []
    for invention in inventions_visibles():
        cartes.append({**invention, "copies": comptes[invention["id"]]})
    secret = INVENTIONS_PAR_ID["souvenir-efface"]
    if comptes[secret["id"]]:
        cartes.append({**secret, "copies": comptes[secret["id"]]})

    progression = []
    possedees = set(session["collection"])
    for contenu in SALLES:
        total = sum(1 for carte in cartes if carte["salle"] == contenu["id"] and not carte.get("secret"))
        trouvees = sum(
            1 for carte in cartes
            if carte["salle"] == contenu["id"] and not carte.get("secret") and carte["id"] in possedees
        )
        progression.append({**contenu, "trouvees": trouvees, "total": total})

    return render_template(
        "collection.html",
        cartes=cartes,
        progression=progression,
        raretes=RARETES,
    )


@bp.get("/surprise")
def salle_surprise():
    invention = random.choice(inventions_visibles())
    return redirect(url_for("museum.fiche_invention", invention_id=invention["id"]))


@bp.post("/api/spin")
def api_spin():
    donnees = request.get_json(silent=True)
    if not isinstance(donnees, dict) or set(donnees) != {"mise"}:
        return jsonify({"error": "Envoie une mise entière valide."}), 400
    try:
        resultat = jouer_tour(donnees["mise"])
    except ValueError as erreur:
        return jsonify({"error": str(erreur)}), 400

    carte = resultat["carte"]
    return jsonify(
        {
            "rouleaux": resultat["rouleaux"],
            "symboles": [SYMBOLES[symbole]["emoji"] for symbole in resultat["rouleaux"]],
            "gain": resultat["gain"],
            "solde": resultat["solde"],
            "fragments": resultat["fragments"],
            "carte": carte,
            "conversion_fragment": bool(carte and resultat["gain"] == 0),
        }
    )


@bp.post("/api/conservateur")
def api_conservateur():
    donnees = request.get_json(silent=True)
    if not isinstance(donnees, dict) or not isinstance(donnees.get("action"), str):
        return jsonify({"error": "La demande du Conservateur est invalide."}), 400
    action = donnees["action"]

    try:
        if action == "histoire" and set(donnees) == {"action", "invention_id", "niveau"}:
            invention_id = donnees["invention_id"]
            if not isinstance(invention_id, str) or len(invention_id) > 80:
                raise ValueError("Cette carte n’est pas reconnue.")
            invention = INVENTIONS_PAR_ID.get(invention_id)
            if invention is None or (
                invention.get("secret") and invention_id not in session["collection"]
            ):
                raise ValueError("Cette carte n’est pas encore dans les archives.")
            niveau = valider_niveau(donnees["niveau"])
            texte, mode = raconter_carte(invention, niveau)
            return jsonify({"reponse": texte, "mode": mode})

        if action == "visite" and set(donnees) == {"action", "interets"}:
            interets = valider_interets(donnees["interets"], INTERETS_AUTORISES)
            collection = [
                INVENTIONS_PAR_ID[identifiant]["nom"]
                for identifiant in session["collection"]
                if identifiant in INVENTIONS_PAR_ID
            ]
            texte, mode = proposer_visite(SALLES, interets, collection)
            return jsonify({"reponse": texte, "mode": mode})

        if action == "quiz" and set(donnees) == {"action"}:
            question = creer_question(inventions_visibles())
            return jsonify(question)

        if action == "reponse" and set(donnees) == {"action", "id", "reponse"}:
            identifiant = donnees["id"]
            if not isinstance(identifiant, str) or len(identifiant) > 40:
                raise ValueError("Cette question n’est plus active.")
            resultat = verifier_reponse_question(
                identifiant,
                donnees["reponse"],
                INVENTIONS_PAR_ID,
            )
            resultat["solde"] = session["jetons"]
            return jsonify(resultat)
    except ValueError as erreur:
        return jsonify({"error": str(erreur)}), 400

    return jsonify({"error": "Cette action du Conservateur n’existe pas."}), 400


@bp.post("/api/easter-egg")
def api_easter_egg():
    invention = debloquer_secret()
    if invention is None:
        return jsonify({"deja_debloque": True, "carte": None, "solde": session["jetons"]})
    return jsonify(
        {"deja_debloque": False, "carte": invention, "solde": session["jetons"]}
    )
