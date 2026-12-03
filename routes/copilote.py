# Routes du copilote IA et de la page de transparence (personne 2).
# Pour l'instant : deux pages vides à remplir. Plus tard : /api/copilote, /detective...
from flask import Blueprint, render_template

bp = Blueprint("copilote", __name__)


@bp.route("/copilote")
def copilote():
    return render_template("copilote.html")


@bp.route("/comment-ca-marche")
def comment_ca_marche():
    return render_template("comment_ca_marche.html")
