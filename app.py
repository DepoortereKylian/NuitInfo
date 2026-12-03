from flask import Flask, jsonify, render_template, request
from machine import lancer_machine

app = Flask(__name__)

@app.route("/")
def accueil():
    return render_template("casino.html")

@app.route("/api/spin", methods=["POST"])
def spin():
    data = request.get_json(silent=True)
    mise = data.get("mise", 1) if isinstance(data, dict) else 1

    try:
        resultat = lancer_machine(mise)
    except ValueError as erreur:
        return jsonify({"error": str(erreur)}), 400

    return jsonify(resultat)

if __name__ == "__main__":
    app.run(debug=True)