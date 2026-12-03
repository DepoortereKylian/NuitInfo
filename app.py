from flask import Flask, render_template

from routes.musee import bp as musee_bp
from routes.copilote import bp as copilote_bp
from routes.casino import bp as casino_bp

app = Flask(__name__)

# Chaque personne a son fichier de routes (un "Blueprint"). On les branche ici.
# Seule la personne 1 modifie ce fichier.
app.register_blueprint(musee_bp)
app.register_blueprint(copilote_bp)
app.register_blueprint(casino_bp)


@app.errorhandler(404)
def introuvable(_erreur):
    return render_template("404.html"), 404


if __name__ == "__main__":
    app.run(debug=True)
