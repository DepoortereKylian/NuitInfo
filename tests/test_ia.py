import sys
from types import ModuleType

import pytest

from museum.data import INVENTIONS_PAR_ID, SALLES
from services.ia import (
    _appeler_claude,
    proposer_visite,
    raconter_carte,
    valider_interets,
    valider_niveau,
)


def test_reponses_locales_fonctionnent_sans_cle(app):
    invention = INVENTIONS_PAR_ID["coeur-lumiere"]
    with app.test_request_context("/"):
        histoire, mode_histoire = raconter_carte(invention, "enfant")
        visite, mode_visite = proposer_visite(
            SALLES, ["soins"], ["Le pansement vivant"]
        )

    assert "cœur de lumière" in histoire
    assert mode_histoire == "local"
    assert "Santé" in visite
    assert "Le pansement vivant" in visite
    assert mode_visite == "local"


def test_fallback_local_si_le_client_anthropic_echoue(app, monkeypatch):
    module = ModuleType("anthropic")

    class ClientEnPanne:
        def __init__(self, **_options):
            self.messages = self

        def create(self, **_options):
            raise TimeoutError("service indisponible")

    module.Anthropic = ClientEnPanne
    monkeypatch.setitem(sys.modules, "anthropic", module)
    app.config["ANTHROPIC_API_KEY"] = "cle-de-test"

    with app.test_request_context("/"):
        texte, mode = _appeler_claude("test", {}, lambda: "réponse locale")

    assert texte == "réponse locale"
    assert mode == "local"


def test_reponse_anthropic_valide_est_utilisee(app, monkeypatch):
    module = ModuleType("anthropic")

    class ClientValide:
        def __init__(self, **options):
            assert options["timeout"] == 8.0
            self.messages = self

        def create(self, **_options):
            return type(
                "Resultat",
                (),
                {"content": [type("Bloc", (), {"type": "text", "text": "Récit IA."})()]},
            )()

    module.Anthropic = ClientValide
    monkeypatch.setitem(sys.modules, "anthropic", module)
    app.config["ANTHROPIC_API_KEY"] = "cle-de-test"

    with app.test_request_context("/"):
        texte, mode = _appeler_claude("test", {}, lambda: "réponse locale")

    assert texte == "Récit IA."
    assert mode == "ia"


def test_validateurs_ia_refusent_entrees_non_autorisees():
    assert valider_niveau("expert") == "expert"
    assert valider_interets(["soins", "soins"], {"soins"}) == ["soins"]

    for valeur in ([], "prompt", 42):
        with pytest.raises(ValueError):
            valider_niveau(valeur)

    with pytest.raises(ValueError):
        valider_interets(["instruction arbitraire"], {"soins"})
