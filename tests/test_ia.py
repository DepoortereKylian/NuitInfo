import casino.ia as ia
from casino.engine import load_config


def test_histoires_fallback_sont_adaptees_au_niveau(app):
    carte = load_config()["cards"][0]
    with app.app_context():
        texte_enfant, mode = ia.raconter_carte(carte, "enfant")
        texte_expert, mode_expert = ia.raconter_carte(carte, "expert")

    assert carte["name"] in texte_enfant
    assert carte["year"] and str(carte["year"]) in texte_enfant
    assert "Repère historique" in texte_expert
    assert mode == mode_expert == "local"


def test_quiz_local_peut_bluffer_sans_reveler_la_verite_au_client(app, monkeypatch):
    monkeypatch.setattr(ia.secrets, "randbelow", lambda _limite: 1)

    with app.app_context():
        affirmation, reponse, mode, card_id = ia.creer_question_futur(
            load_config()["cards"]
        )

    assert affirmation.startswith("« ")
    assert reponse is False
    assert mode == "local"
    assert card_id is None


def test_erreur_api_claude_utilise_le_fallback_local(app, monkeypatch):
    class ClientEnPanne:
        def __init__(self, **_kwargs):
            self.messages = self

        def create(self, **_kwargs):
            raise TimeoutError("service indisponible")

    import anthropic

    monkeypatch.setattr(anthropic, "Anthropic", ClientEnPanne)
    app.config["ANTHROPIC_API_KEY"] = "cle-de-test"
    carte = load_config()["cards"][0]

    with app.app_context():
        texte, mode = ia.raconter_carte(carte, "adulte")

    assert carte["name"] in texte
    assert mode == "local"
