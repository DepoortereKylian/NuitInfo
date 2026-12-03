# Routes du musée (personne 1).
from flask import Blueprint, render_template, abort

from donnees import SALLES

bp = Blueprint("musee", __name__)


@bp.route("/")
def accueil():
    return render_template("accueil.html", salles=SALLES)


@bp.route("/salle/<int:salle_id>")
def salle(salle_id):
    s = next((x for x in SALLES if x["id"] == salle_id), None)
    if s is None:
        abort(404)
    return render_template("salle.html", salle=s)
