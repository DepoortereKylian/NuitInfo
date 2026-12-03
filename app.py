
from flask import Flask, render_template, jsonify, session
import secrets

app = Flask(__name__)

# À remplacer par une vraie clé secrète avant le déploiement.
app.secret_key = "cle-secrete-a-changer"

SYMBOLES = ["🍎", "⭐", "💎", "🚀", "🌙"]

GAINS = {
    ("🍎", "🍎", "🍎"): 5,
    ("⭐", "⭐", "⭐"): 10,
    ("💎", "💎", "💎"): 20,
    ("🚀", "🚀", "🚀"): 15,
    ("🌙", "🌙", "🌙"): 25,
}

@app.route("/")
def accueil():
    return render_template("machine.html")


@app.route("/api/balance")
def balance():
    if "jetons" not in session:
        session["jetons"] = 0

    return jsonify({"jetons": session["jetons"]})


@app.route("/api/spin", methods=["POST"])
def spin():
    if "jetons" not in session:
        session["jetons"] = 0

    # Le serveur choisit les trois symboles.
    resultat = tuple(secrets.choice(SYMBOLES) for _ in range(3))

    # Calcul des gains.
    gain = GAINS.get(resultat, 0)

    session["jetons"] += gain

    return jsonify({
        "symboles": resultat,
        "gain": gain,
        "jetons": session["jetons"]
    })


if __name__ == "__main__":
    app.run(debug=True)
