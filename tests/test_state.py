import pytest

from casino.state import PlayerState


def test_player_state_est_serialisable_et_reconstructible():
    original = PlayerState(tokens=42, fragments=3, collection={"carte-a": 2})

    assert PlayerState.from_dict(original.to_dict()) == original


def test_player_state_ajoute_cartes_et_modifie_les_jetons():
    state = PlayerState()
    state.add_card("objet-futur")
    state.add_card("objet-futur")
    state.debit(15)
    state.credit(4)

    assert state.to_dict() == {
        "tokens": 89,
        "fragments": 0,
        "collection": {"objet-futur": 2},
    }


@pytest.mark.parametrize(
    "values",
    [
        {"tokens": True, "fragments": 0, "collection": {}},
        {"tokens": 10, "fragments": -1, "collection": {}},
        {"tokens": 10, "fragments": 0, "collection": {"x": True}},
        {"tokens": 10, "fragments": 0, "collection": []},
    ],
)
def test_player_state_refuse_les_donnees_invalides(values):
    with pytest.raises(ValueError):
        PlayerState.from_dict(values)
