import copy
import json
import random
from functools import lru_cache
from pathlib import Path


RARETES = {"common", "rare", "epic", "legendary"}


class CasinoRuleError(ValueError):
    def __init__(self, code, message, status=400):
        super().__init__(message)
        self.code = code
        self.status = status


@lru_cache(maxsize=1)
def _read_default_config():
    path = Path(__file__).with_name("config.json")
    with path.open(encoding="utf-8") as fichier:
        return validate_config(json.load(fichier))


def load_config():
    """Charge une copie validée de la configuration par défaut."""
    return copy.deepcopy(_read_default_config())


def validate_config(config):
    if not isinstance(config, dict):
        raise ValueError("La configuration casino doit être un objet JSON.")

    symbols = config.get("symbols")
    cards = config.get("cards")
    if not isinstance(symbols, list) or not symbols:
        raise ValueError("La configuration doit contenir des symboles.")
    if not isinstance(cards, list) or not cards:
        raise ValueError("La configuration doit contenir des cartes.")

    symbol_ids = set()
    symbol_rarities = set()
    for symbol in symbols:
        if not isinstance(symbol, dict):
            raise ValueError("Chaque symbole doit être un objet.")
        symbol_id = symbol.get("id")
        if not isinstance(symbol_id, str) or not symbol_id or symbol_id in symbol_ids:
            raise ValueError("Chaque symbole doit avoir un identifiant unique.")
        symbol_ids.add(symbol_id)
        if not isinstance(symbol.get("symbol"), str) or not symbol["symbol"]:
            raise ValueError(f"Le symbole {symbol_id} doit avoir un libellé.")
        for field in ("weight", "multiplier"):
            value = symbol.get(field)
            if isinstance(value, bool) or not isinstance(value, int) or value < 1:
                raise ValueError(f"{field} du symbole {symbol_id} doit être un entier positif.")
        rarity = symbol.get("reward_rarity")
        if rarity not in RARETES:
            raise ValueError(f"Rareté de récompense invalide pour {symbol_id}.")
        symbol_rarities.add(rarity)

    card_ids = set()
    card_rarities = set()
    for card in cards:
        if not isinstance(card, dict):
            raise ValueError("Chaque carte doit être un objet.")
        card_id = card.get("id")
        if not isinstance(card_id, str) or not card_id or card_id in card_ids:
            raise ValueError("Chaque carte doit avoir un identifiant unique.")
        card_ids.add(card_id)
        if card.get("rarity") not in RARETES:
            raise ValueError(f"Rareté invalide pour la carte {card_id}.")
        card_rarities.add(card["rarity"])
        if (
            not isinstance(card.get("name"), str)
            or not isinstance(card.get("description"), str)
            or not isinstance(card.get("symbol"), str)
            or isinstance(card.get("year"), bool)
            or not isinstance(card.get("year"), int)
        ):
            raise ValueError(f"La carte {card_id} doit avoir un nom et une description.")

    if not symbol_rarities.issubset(card_rarities):
        raise ValueError("Il manque des cartes pour une rareté utilisée par les symboles.")
    for field in ("initial_tokens", "max_bet", "fragments_per_card"):
        value = config.get(field)
        if isinstance(value, bool) or not isinstance(value, int) or value < 1:
            raise ValueError(f"{field} doit être un entier positif.")

    rewards = config.get("rewards")
    if not isinstance(rewards, dict) or not rewards:
        raise ValueError("La configuration doit contenir des événements de récompense.")
    for event, rule in rewards.items():
        if (
            not isinstance(event, str)
            or not isinstance(rule, dict)
            or isinstance(rule.get("tokens"), bool)
            or not isinstance(rule.get("tokens"), int)
            or rule["tokens"] < 0
            or isinstance(rule.get("max_claims"), bool)
            or not isinstance(rule.get("max_claims"), int)
            or rule["max_claims"] < 1
        ):
            raise ValueError(f"Règle de récompense invalide : {event}.")

    egg = config.get("easter_egg")
    if (
        not isinstance(egg, dict)
        or egg.get("three_sevens_symbol_id") not in symbol_ids
        or egg.get("secret_card_id") not in card_ids
        or isinstance(egg.get("bonus_tokens"), bool)
        or not isinstance(egg.get("bonus_tokens"), int)
        or egg["bonus_tokens"] < 0
    ):
        raise ValueError("Configuration du bonus secret invalide.")
    return config


def validate_bet(bet, balance, max_bet):
    if isinstance(bet, bool) or not isinstance(bet, int):
        raise CasinoRuleError("invalid_bet", "La mise doit être un nombre entier.")
    if bet < 1:
        raise CasinoRuleError("invalid_bet", "La mise doit être supérieure à zéro.")
    if bet > max_bet:
        raise CasinoRuleError("bet_too_large", "La mise dépasse la limite autorisée.")
    if bet > balance:
        raise CasinoRuleError("insufficient_tokens", "La mise dépasse ton solde.", 409)


def draw_symbol(config, rng=None):
    generator = rng if rng is not None else random.SystemRandom()
    symbols = config["symbols"]
    return generator.choices(
        symbols,
        weights=[symbol["weight"] for symbol in symbols],
        k=1,
    )[0]["id"]


def calculate_payout(bet, reels, config):
    if isinstance(bet, bool) or not isinstance(bet, int) or bet < 1:
        raise CasinoRuleError("invalid_bet", "La mise doit être un entier positif.")
    if not isinstance(reels, (list, tuple)) or len(reels) != 3:
        raise CasinoRuleError("invalid_reels", "Un tirage doit contenir trois rouleaux.")
    symbols_by_id = {symbol["id"]: symbol for symbol in config["symbols"]}
    if any(not isinstance(symbol_id, str) or symbol_id not in symbols_by_id for symbol_id in reels):
        raise CasinoRuleError("invalid_reels", "Un rouleau contient un symbole inconnu.")
    if reels[0] != reels[1] or reels[1] != reels[2]:
        return 0
    return bet * symbols_by_id[reels[0]]["multiplier"]


def play_round(bet, balance, config, rng=None):
    validate_bet(bet, balance, config["max_bet"])
    generator = rng if rng is not None else random.SystemRandom()
    reels = [draw_symbol(config, generator) for _ in range(3)]
    payout = calculate_payout(bet, reels, config)
    symbols_by_id = {symbol["id"]: symbol for symbol in config["symbols"]}
    rarity = symbols_by_id[reels[0]]["reward_rarity"] if payout else None
    return {"reels": reels, "payout": payout, "rarity": rarity}


def choose_card(rarity, config, rng=None):
    generator = rng if rng is not None else random.SystemRandom()
    available = [
        card for card in config["cards"]
        if card["rarity"] == rarity and not card.get("secret", False)
    ]
    if not available:
        raise RuntimeError(f"Aucune carte disponible pour la rareté {rarity}.")
    return copy.deepcopy(generator.choice(available))
