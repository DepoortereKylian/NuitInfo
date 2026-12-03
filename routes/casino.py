# Routes du casino (personne 3).
# Pour l'instant : une page vide à remplir. Plus tard : /api/jetons, /api/roue...
from flask import Blueprint, render_template

bp = Blueprint("casino", __name__)


@bp.route("/casino")
def casino():
    return render_template("casino.html")
