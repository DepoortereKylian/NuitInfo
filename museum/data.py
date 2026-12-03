import json
from pathlib import Path


DATA_DIR = Path(__file__).resolve().parent.parent / "data"

with (DATA_DIR / "inventions.json").open(encoding="utf-8") as file:
    INVENTIONS = json.load(file)

with (DATA_DIR / "salles.json").open(encoding="utf-8") as file:
    SALLES = json.load(file)

INVENTIONS_PAR_ID = {invention["id"]: invention for invention in INVENTIONS}
SALLES_PAR_ID = {salle["id"]: salle for salle in SALLES}
INTERETS_AUTORISES = {
    interet for salle in SALLES for interet in salle["interets"]
}


def inventions_visibles():
    return [invention for invention in INVENTIONS if not invention.get("secret")]
