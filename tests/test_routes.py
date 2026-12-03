import pytest
from flask import Flask
from flask.sessions import SecureCookieSessionInterface

from casino import casino_bp
from casino.state import PlayerState


def test_etat_initial_et_session_stockes_cote_serveur(client):
    response = client.get("/api/casino/state")

    assert response.status_code == 200
    assert response.get_json() == {"tokens": 100, "fragments": 0, "collection": {}}
    assert not isinstance(
        client.application.session_interface,
        SecureCookieSessionInterface,
    )


def test_config_publique_expose_les_symboles_au_widget(client):
    response = client.get("/api/casino/config")

    assert response.status_code == 200
    config = response.get_json()
    assert config["max_bet"] == 10000
    assert config["fragments_per_card"] == 5
    assert any(symbol["symbol"] == "BAR" for symbol in config["symbols"])


def test_blueprint_s_enregistre_dans_une_application_hote(tmp_path):
    host = Flask("jeu_3d")
    host.config.update(
        SECRET_KEY="integration-test-key",
        CASINO_SESSION_DIR=str(tmp_path / "host-sessions"),
    )
    host.register_blueprint(casino_bp, url_prefix="/api/casino")

    response = host.test_client().get("/api/casino/state")

    assert response.status_code == 200
    assert response.get_json()["tokens"] == 100


def test_cors_refuse_l_origine_wildcard_avec_session_credential():
    host = Flask("cors_invalide")
    host.config.update(SECRET_KEY="test-key", CASINO_CORS_ORIGINS="*")

    with pytest.raises(ValueError, match="origines exactes"):
        host.register_blueprint(casino_bp, url_prefix="/api/casino")


def test_tirage_gagnant_debloque_une_carte_et_le_secret_des_trois_sept(
    client, monkeypatch
):
    monkeypatch.setattr(
        "casino.routes.play_round",
        lambda _mise, _balance, _config: {
            "reels": ["seven", "seven", "seven"],
            "payout": 100,
            "rarity": "legendary",
        },
    )

    response = client.post("/api/casino/spin", json={"mise": 5})

    assert response.status_code == 200
    result = response.get_json()
    assert result["gain"] == 100
    assert result["secret_debloque"] is True
    assert len(result["cartes_debloquees"]) == 2
    assert result["etat"]["tokens"] == 272
    assert result["etat"]["collection"]["souvenir-efface"] == 1


def test_cinq_pertes_convertissent_les_fragments_en_carte_commune(
    client, monkeypatch
):
    monkeypatch.setattr(
        "casino.routes.play_round",
        lambda _mise, _balance, _config: {
            "reels": ["seven", "bar", "star"],
            "payout": 0,
            "rarity": None,
        },
    )

    results = [
        client.post("/api/casino/spin", json={"mise": 1}).get_json()
        for _ in range(5)
    ]

    assert results[-1]["etat"]["fragments"] == 0
    assert results[-1]["cartes_debloquees"][0]["rarity"] == "common"
    assert results[-1]["etat"]["tokens"] == 95


def test_tirages_refusent_les_mises_invalides_sans_changer_le_solde(client):
    invalides = [
        {"mise": True},
        {"mise": 0},
        {"mise": -1},
        {"mise": 1.5},
        {"mise": 101},
        {"mise": 10001},
        {"mise": 1, "tokens": 999999},
    ]

    for donnees in invalides:
        response = client.post("/api/casino/spin", json=donnees)
        assert response.status_code in {400, 409}
        assert response.get_json()["error"]["code"]

    assert client.get("/api/casino/state").get_json()["tokens"] == 100


def test_reward_est_configuree_et_idempotente(client):
    premiere = client.post(
        "/api/casino/reward",
        json={"event": "salle_visitee", "event_id": "sante"},
    )
    repetee = client.post(
        "/api/casino/reward",
        json={"event": "salle_visitee", "event_id": "sante"},
    )

    assert premiere.status_code == 200
    assert premiere.get_json()["credited"] == 10
    assert premiere.get_json()["state"]["tokens"] == 110
    assert repetee.status_code == 409
    assert client.get("/api/casino/state").get_json()["tokens"] == 110


def test_reward_refuse_un_evenement_inconnu(client):
    response = client.post("/api/casino/reward", json={"event": "argent_reel"})

    assert response.status_code == 400
    assert response.get_json()["error"]["code"] == "unknown_event"


def test_conservateur_raconte_une_carte_de_la_collection(client):
    with client.session_transaction() as player_session:
        player_session["casino_state"] = PlayerState(
            tokens=100,
            collection={"pansement-vivant": 1},
        ).to_dict()

    response = client.post(
        "/api/casino/conservateur",
        json={
            "action": "histoire",
            "card_id": "pansement-vivant",
            "niveau": "enfant",
        },
    )

    assert response.status_code == 200
    assert response.get_json()["mode"] == "local"
    assert "Le pansement vivant" in response.get_json()["texte"]


def test_conservateur_refuse_un_niveau_inconnu(client):
    with client.session_transaction() as player_session:
        player_session["casino_state"] = PlayerState(
            tokens=100,
            collection={"pansement-vivant": 1},
        ).to_dict()

    response = client.post(
        "/api/casino/conservateur",
        json={
            "action": "histoire",
            "card_id": "pansement-vivant",
            "niveau": "secret",
        },
    )

    assert response.status_code == 400
    assert response.get_json()["error"]["code"] == "invalid_level"


def test_quiz_cache_la_reponse_et_recompense_seulement_si_correct(
    client, monkeypatch
):
    monkeypatch.setattr("casino.ia.secrets.randbelow", lambda _limite: 0)
    question = client.post(
        "/api/casino/conservateur",
        json={"action": "question"},
    ).get_json()
    assert "reponse" not in question

    response = client.post(
        "/api/casino/conservateur",
        json={
            "action": "reponse",
            "question_id": question["question_id"],
            "reponse": True,
        },
    )

    assert response.status_code == 200
    assert response.get_json()["correcte"] is True
    assert response.get_json()["recompense"] == 10
    assert response.get_json()["etat"]["tokens"] == 110

    rejouee = client.post(
        "/api/casino/conservateur",
        json={
            "action": "reponse",
            "question_id": question["question_id"],
            "reponse": True,
        },
    )
    assert rejouee.status_code == 409


def test_cors_est_limite_a_l_origine_configuree(client):
    response = client.get(
        "/api/casino/state",
        headers={"Origin": "http://localhost:3000"},
    )

    assert response.headers["Access-Control-Allow-Origin"] == "http://localhost:3000"
    assert response.headers["Access-Control-Allow-Credentials"] == "true"


def test_preflight_cors_autorise_post_json(client):
    response = client.options(
        "/api/casino/spin",
        headers={
            "Origin": "http://localhost:3000",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type",
        },
    )

    assert response.status_code == 200
    assert response.headers["Access-Control-Allow-Origin"] == "http://localhost:3000"
    assert "POST" in response.headers["Access-Control-Allow-Methods"]


def test_api_refuse_une_demande_trop_volumineuse(client):
    client.application.config["MAX_CONTENT_LENGTH"] = 1000000
    response = client.post(
        "/api/casino/conservateur",
        data='{"action":"histoire","card_id":"' + ("x" * 17000) + '"}',
        content_type="application/json",
    )

    assert response.status_code == 413
    assert response.get_json()["error"]["code"] == "request_too_large"


def test_code_secret_est_recompense_une_seule_fois(client):
    premier = client.post("/api/casino/easter-egg").get_json()
    second = client.post("/api/casino/easter-egg").get_json()

    assert premier["secret_debloque"] is True
    assert premier["etat"]["tokens"] == 177
    assert second["secret_debloque"] is False
    assert second["etat"]["tokens"] == 177
