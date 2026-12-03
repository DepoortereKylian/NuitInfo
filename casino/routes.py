import secrets
from copy import deepcopy

from flask import current_app, jsonify, request, session
from werkzeug.exceptions import RequestEntityTooLarge

from . import casino_bp
from .engine import CasinoRuleError, choose_card, load_config, play_round
from .ia import creer_question_futur, raconter_carte
from .state import PlayerState


def _config():
    return current_app.config.get("CASINO_CONFIG") or load_config()


def _charger_etat():
    configuration = _config()
    try:
        etat = PlayerState.from_dict(
            session.get("casino_state"),
            initial_tokens=configuration["initial_tokens"],
        )
    except ValueError as erreur:
        raise CasinoRuleError("invalid_state", "L’état joueur est invalide.", 500) from erreur
    session["casino_state"] = etat.to_dict()
    return etat


def _sauver_etat(etat):
    session["casino_state"] = etat.to_dict()


def _payload_etat(etat):
    return etat.to_dict()


def _erreur(code, message, status):
    return jsonify({"error": {"code": code, "message": message}}), status


def _donnees_json():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        raise CasinoRuleError("invalid_json", "Envoie un objet JSON valide.")
    return data


def _recompenser(etat, evenement, identifiant):
    regle = _config()["rewards"].get(evenement)
    if regle is None:
        raise CasinoRuleError("unknown_event", "Cet événement de récompense est inconnu.")

    deja_recompenses = session.get("casino_reward_claims", [])
    if not isinstance(deja_recompenses, list) or any(
        not isinstance(item, str) for item in deja_recompenses
    ):
        raise CasinoRuleError("invalid_state", "L’historique des récompenses est invalide.", 500)

    cle = f"{evenement}:{identifiant}"
    if cle in deja_recompenses:
        raise CasinoRuleError(
            "reward_already_claimed",
            "Cette activité a déjà été récompensée.",
            409,
        )
    nombre = sum(item.startswith(f"{evenement}:") for item in deja_recompenses)
    if nombre >= regle["max_claims"]:
        raise CasinoRuleError(
            "reward_limit_reached",
            "La limite de récompenses pour cette activité est atteinte.",
            409,
        )
    if len(deja_recompenses) >= 5000:
        raise CasinoRuleError("reward_limit_reached", "La limite de récompenses est atteinte.", 409)

    etat.credit(regle["tokens"])
    deja_recompenses.append(cle)
    session["casino_reward_claims"] = deja_recompenses
    _sauver_etat(etat)
    return regle["tokens"]


def _carte_par_id(card_id):
    return next((carte for carte in _config()["cards"] if carte["id"] == card_id), None)


@casino_bp.get("/config")
def public_config():
    configuration = _config()
    return jsonify(
        {
            "symbols": [
                {
                    "id": symbol["id"],
                    "symbol": symbol["symbol"],
                    "weight": symbol["weight"],
                    "multiplier": symbol["multiplier"],
                    "reward_rarity": symbol["reward_rarity"],
                }
                for symbol in configuration["symbols"]
            ],
            "max_bet": configuration["max_bet"],
            "fragments_per_card": configuration["fragments_per_card"],
        }
    )


@casino_bp.get("/state")
def get_state():
    return jsonify(_payload_etat(_charger_etat()))


@casino_bp.post("/spin")
def spin():
    try:
        donnees = _donnees_json()
        if set(donnees) != {"mise"}:
            raise CasinoRuleError("invalid_request", "Le corps doit contenir uniquement « mise ».")
        etat = _charger_etat()
        configuration = _config()
        tour = play_round(
            donnees["mise"],
            etat.tokens,
            configuration,
        )
        etat.debit(donnees["mise"])
        etat.credit(tour["payout"])

        cartes_debloquees = []
        if tour["payout"]:
            carte = choose_card(tour["rarity"], configuration)
            etat.add_card(carte["id"])
            cartes_debloquees.append(carte)
        else:
            etat.fragments += 1
            if etat.fragments >= configuration["fragments_per_card"]:
                etat.fragments -= configuration["fragments_per_card"]
                carte = choose_card("common", configuration)
                etat.add_card(carte["id"])
                cartes_debloquees.append(carte)

        rouleaux = [
            {
                "id": symbol_id,
                "symbol": next(
                    symbol["symbol"]
                    for symbol in configuration["symbols"]
                    if symbol["id"] == symbol_id
                ),
            }
            for symbol_id in tour["reels"]
        ]
        secret_debloque = False
        egg = configuration["easter_egg"]
        if (
            len(tour["reels"]) == 3
            and all(symbol_id == egg["three_sevens_symbol_id"] for symbol_id in tour["reels"])
        ):
            secret_debloque = _debloquer_secret(etat, cartes_debloquees)

        _sauver_etat(etat)
        return jsonify(
            {
                "mise": donnees["mise"],
                "rouleaux": rouleaux,
                "gain": tour["payout"],
                "cartes_debloquees": cartes_debloquees,
                "fragments_gagnes": 0 if tour["payout"] else 1,
                "secret_debloque": secret_debloque,
                "etat": _payload_etat(etat),
            }
        )
    except CasinoRuleError as erreur:
        return _erreur(erreur.code, str(erreur), erreur.status)


@casino_bp.post("/reward")
def reward():
    try:
        donnees = _donnees_json()
        if not set(donnees).issubset({"event", "event_id"}) or "event" not in donnees:
            raise CasinoRuleError(
                "invalid_request",
                "Le corps doit contenir « event » et éventuellement « event_id ».",
            )
        evenement = donnees["event"]
        if not isinstance(evenement, str) or not evenement:
            raise CasinoRuleError("invalid_event", "L’événement doit être une chaîne valide.")
        identifiant = donnees.get("event_id", "unique")
        if not isinstance(identifiant, str) or not 1 <= len(identifiant) <= 100:
            raise CasinoRuleError("invalid_event_id", "event_id doit contenir de 1 à 100 caractères.")

        etat = _charger_etat()
        jetons = _recompenser(etat, evenement, identifiant)
        return jsonify(
            {
                "event": evenement,
                "credited": jetons,
                "state": _payload_etat(etat),
            }
        )
    except CasinoRuleError as erreur:
        return _erreur(erreur.code, str(erreur), erreur.status)


def _debloquer_secret(etat, cartes_debloquees):
    configuration = _config()
    card_id = configuration["easter_egg"]["secret_card_id"]
    if card_id in etat.collection:
        return False
    carte = _carte_par_id(card_id)
    if carte is None:
        raise RuntimeError("La carte secrète n’existe pas dans la configuration.")
    etat.add_card(card_id)
    etat.credit(configuration["easter_egg"]["bonus_tokens"])
    cartes_debloquees.append(deepcopy(carte))
    return True


@casino_bp.post("/easter-egg")
def easter_egg():
    etat = _charger_etat()
    cartes = []
    debloque = _debloquer_secret(etat, cartes)
    _sauver_etat(etat)
    return jsonify(
        {
            "secret_debloque": debloque,
            "cartes_debloquees": cartes,
            "etat": _payload_etat(etat),
        }
    )


@casino_bp.post("/conservateur")
def conservateur():
    try:
        donnees = _donnees_json()
        action = donnees.get("action")
        configuration = _config()

        if action == "histoire" and set(donnees) == {"action", "card_id", "niveau"}:
            card_id = donnees["card_id"]
            niveau = donnees["niveau"]
            if not isinstance(card_id, str) or len(card_id) > 100:
                raise CasinoRuleError("invalid_card", "Identifiant de carte invalide.")
            if not isinstance(niveau, str):
                raise CasinoRuleError("invalid_level", "Niveau de récit invalide.")
            if niveau not in {"enfant", "adulte", "expert"}:
                raise CasinoRuleError("invalid_level", "Choisis enfant, adulte ou expert.")
            etat = _charger_etat()
            if etat.collection.get(card_id, 0) < 1:
                raise CasinoRuleError("card_not_owned", "Cette carte n’est pas dans ta collection.", 404)
            carte = _carte_par_id(card_id)
            if carte is None:
                raise CasinoRuleError("card_not_found", "Carte inconnue.", 404)
            texte, mode = raconter_carte(carte, niveau)
            return jsonify({"action": "histoire", "texte": texte, "mode": mode})

        if action == "question" and set(donnees) == {"action"}:
            affirmation, reponse, mode, card_id = creer_question_futur(configuration["cards"])
            question_id = secrets.token_urlsafe(16)
            session["casino_question"] = {
                "id": question_id,
                "reponse": reponse,
                "card_id": card_id,
                "used": False,
            }
            return jsonify(
                {
                    "action": "question",
                    "question_id": question_id,
                    "affirmation": affirmation,
                    "mode": mode,
                }
            )

        if action == "reponse" and set(donnees) == {"action", "question_id", "reponse"}:
            question_id = donnees["question_id"]
            reponse = donnees["reponse"]
            question = session.get("casino_question")
            if not isinstance(question_id, str) or len(question_id) > 100:
                raise CasinoRuleError("invalid_question", "Question invalide.")
            if not isinstance(reponse, bool):
                raise CasinoRuleError("invalid_answer", "La réponse doit être vrai ou faux.")
            if not question or question.get("id") != question_id or question.get("used"):
                raise CasinoRuleError("question_expired", "Cette question n’est plus active.", 409)

            correcte = reponse is question["reponse"]
            question["used"] = True
            session["casino_question"] = question
            etat = _charger_etat()
            recompense = (
                _recompenser(etat, "quiz_reussi", question_id)
                if correcte
                else 0
            )
            explication = (
                "Oui, cette invention figure dans les archives."
                if question["reponse"]
                else "Non, le Conservateur avait inventé cette invention."
            )
            if question["card_id"]:
                carte = _carte_par_id(question["card_id"])
                explication = f"Oui : {carte['name']} est bien dans les archives."
            return jsonify(
                {
                    "action": "reponse",
                    "correcte": correcte,
                    "recompense": recompense,
                    "explication": explication,
                    "etat": _payload_etat(etat),
                }
            )

        raise CasinoRuleError(
            "invalid_action",
            "Action attendue : histoire, question ou reponse.",
        )
    except CasinoRuleError as erreur:
        return _erreur(erreur.code, str(erreur), erreur.status)
    except ValueError as erreur:
        return _erreur("invalid_request", str(erreur), 400)


@casino_bp.errorhandler(RequestEntityTooLarge)
def request_too_large(_error):
    return _erreur(
        "request_too_large",
        "La demande est trop volumineuse.",
        413,
    )
