from collections import Counter
import random

import pytest

from casino.engine import (
    CasinoRuleError,
    calculate_payout,
    choose_card,
    draw_symbol,
    load_config,
    validate_bet,
)


def test_tirage_pondere_respecte_les_poids():
    configuration = load_config()
    rng = random.Random(2319)
    essais = 20000
    resultats = Counter(draw_symbol(configuration, rng) for _ in range(essais))
    poids_total = sum(symbole["weight"] for symbole in configuration["symbols"])

    for symbole in configuration["symbols"]:
        frequence_attendue = symbole["weight"] / poids_total
        frequence_observee = resultats[symbole["id"]] / essais
        assert abs(frequence_observee - frequence_attendue) < 0.01


def test_calcul_gain_et_perte():
    configuration = load_config()

    assert calculate_payout(5, ["seven", "seven", "seven"], configuration) == 100
    assert calculate_payout(5, ["bar", "bar", "bar"], configuration) == 5
    assert calculate_payout(5, ["seven", "bar", "seven"], configuration) == 0


@pytest.mark.parametrize("mise", [True, False, 0, -1, 1.5, "5", None])
def test_validation_rejette_mises_invalides(mise):
    with pytest.raises(CasinoRuleError):
        validate_bet(mise, balance=100, max_bet=10000)


def test_validation_refuse_mise_superieure_au_solde_et_au_plafond():
    with pytest.raises(CasinoRuleError) as solde:
        validate_bet(101, balance=100, max_bet=10000)
    assert solde.value.code == "insufficient_tokens"

    with pytest.raises(CasinoRuleError) as plafond:
        validate_bet(10001, balance=20000, max_bet=10000)
    assert plafond.value.code == "bet_too_large"


def test_choix_carte_exclut_la_carte_secrete():
    carte = choose_card("legendary", load_config(), random.Random(1))

    assert carte["rarity"] == "legendary"
    assert not carte.get("secret", False)
