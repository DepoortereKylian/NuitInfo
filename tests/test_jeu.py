import pytest
from flask import session

from app import create_app
from museum.data import INVENTIONS, SALLES
from services.jeu import (
    SYMBOLES,
    calculer_gain,
    initialiser_session,
    jouer_tour,
    tirer_symbole,
    valider_mise,
)


class RngFixe:
    def __init__(self, symboles):
        self.symboles = iter(symboles)
        self.poids_recus = None

    def choices(self, population, weights, k):
        self.poids_recus = dict(zip(population, weights))
        return [next(self.symboles)]

    def choice(self, population):
        return population[0]


def test_tirage_pondere_utilise_les_poids_declares():
    rng = RngFixe(["7"])

    assert tirer_symbole(rng) == "7"
    assert rng.poids_recus == {
        symbole: donnees["poids"] for symbole, donnees in SYMBOLES.items()
    }


def test_calcul_gain_et_perte():
    assert calculer_gain(2, ["7", "7", "7"]) == 40
    assert calculer_gain(2, ["7", "diamant", "7"]) == 0
    with pytest.raises(ValueError):
        calculer_gain(2, ["inconnu", "inconnu", "inconnu"])


@pytest.mark.parametrize(
    ("symbole", "multiplicateur"),
    [(symbole, donnees["multiplicateur"]) for symbole, donnees in SYMBOLES.items()],
)
def test_calcul_gain_utilise_le_multiplicateur_du_symbole(symbole, multiplicateur):
    assert calculer_gain(3, [symbole, symbole, symbole]) == 3 * multiplicateur


@pytest.mark.parametrize("mise", [True, False, 0, -1, 1.5, "2", None])
def test_mise_rejette_les_valeurs_invalides(mise):
    with pytest.raises(ValueError):
        valider_mise(mise, 100)


def test_mise_superieure_au_solde_est_rejetee():
    with pytest.raises(ValueError, match="solde"):
        valider_mise(101, 100)


def test_catalogue_contient_les_quatre_salles_et_dix_huit_inventions():
    identifiants = [item["id"] for item in INVENTIONS]
    assert len([item for item in INVENTIONS if not item.get("secret")]) >= 18
    assert len(identifiants) == len(set(identifiants))
    assert {salle["id"] for salle in SALLES} == {
        "sante",
        "energie-climat",
        "espace",
        "ia-societe",
    }
    assert all(2006 <= item["annee"] <= 2046 for item in INVENTIONS)
    assert all(
        item["rarete"] in {"commune", "rare", "epique", "legendaire"}
        for item in INVENTIONS
    )


@pytest.mark.parametrize(
    ("symbole", "rarete", "salle"),
    [
        ("7", "legendaire", None),
        ("diamant", "epique", None),
        ("etoile", "rare", None),
        ("cloche", "rare", "sante"),
        ("terre", "commune", "energie-climat"),
        ("BAR", "commune", None),
    ],
)
def test_tirage_gagnant_debloque_une_carte_de_la_bonne_rarete(
    tmp_path, symbole, rarete, salle
):
    app = create_app(
        {
            "TESTING": True,
            "SECRET_KEY": "test-key",
            "SESSION_CACHE_DIR": str(tmp_path / "sessions"),
        }
    )
    rng = RngFixe([symbole, symbole, symbole])

    with app.test_request_context("/"):
        initialiser_session()
        resultat = jouer_tour(3, rng)
        collection = dict(session["collection"])

    assert resultat["gain"] == 3 * SYMBOLES[symbole]["multiplicateur"]
    assert resultat["solde"] == 100 - 3 + resultat["gain"]
    assert resultat["carte"]["rarete"] == rarete
    if salle:
        assert resultat["carte"]["salle"] == salle
    assert collection == {resultat["carte"]["id"]: 1}


def test_cinq_fragments_debloquent_une_carte_commune(tmp_path):
    app = create_app(
        {
            "TESTING": True,
            "SECRET_KEY": "test-key",
            "SESSION_CACHE_DIR": str(tmp_path / "sessions"),
        }
    )
    rng = RngFixe(["7", "diamant", "etoile"] * 5)

    with app.test_request_context("/"):
        initialiser_session()
        resultats = [jouer_tour(1, rng) for _ in range(5)]

    assert resultats[-1]["fragments"] == 0
    assert resultats[-1]["carte"]["rarete"] == "commune"
    assert sum(resultat["gain"] for resultat in resultats) == 0
