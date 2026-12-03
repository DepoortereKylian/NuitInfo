from dataclasses import dataclass, field


@dataclass
class PlayerState:
    """État de jeu sérialisable, indépendant du stockage Flask."""

    tokens: int = 100
    fragments: int = 0
    collection: dict = field(default_factory=dict)

    def __post_init__(self):
        for name in ("tokens", "fragments"):
            value = getattr(self, name)
            if isinstance(value, bool) or not isinstance(value, int) or value < 0:
                raise ValueError(f"{name} doit être un entier positif ou nul.")
        if not isinstance(self.collection, dict):
            raise ValueError("collection doit être un dictionnaire.")
        for card_id, count in self.collection.items():
            if (
                not isinstance(card_id, str)
                or not card_id
                or isinstance(count, bool)
                or not isinstance(count, int)
                or count < 1
            ):
                raise ValueError("La collection contient une entrée invalide.")

    @classmethod
    def from_dict(cls, data, initial_tokens=100):
        if data is None:
            return cls(tokens=initial_tokens)
        if not isinstance(data, dict) or set(data) != {"tokens", "fragments", "collection"}:
            raise ValueError("L’état joueur stocké est invalide.")
        if not isinstance(data["collection"], dict):
            raise ValueError("La collection stockée doit être un dictionnaire.")
        return cls(
            tokens=data["tokens"],
            fragments=data["fragments"],
            collection=dict(data["collection"]),
        )

    def to_dict(self):
        return {
            "tokens": self.tokens,
            "fragments": self.fragments,
            "collection": dict(self.collection),
        }

    def add_card(self, card_id):
        if not isinstance(card_id, str) or not card_id:
            raise ValueError("L’identifiant de carte est invalide.")
        self.collection[card_id] = self.collection.get(card_id, 0) + 1

    def credit(self, amount):
        if isinstance(amount, bool) or not isinstance(amount, int) or amount < 0:
            raise ValueError("Le crédit doit être un entier positif ou nul.")
        self.tokens += amount

    def debit(self, amount):
        if isinstance(amount, bool) or not isinstance(amount, int) or amount < 1:
            raise ValueError("Le débit doit être un entier positif.")
        if amount > self.tokens:
            raise ValueError("Le solde est insuffisant.")
        self.tokens -= amount
