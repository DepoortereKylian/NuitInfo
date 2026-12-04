from flask import Flask, render_template, abort
from donnees import SALLES, PERSONNE

app = Flask(__name__)



@app.route('/')
def accueil():
    return render_template('accueil.html', salles=SALLES)

@app.route('/salle/<slug>')
def salle(slug):
    for salle in SALLES:
        if salle['slug'] == slug:
            return render_template(salle['template'], salle=salle, salles = SALLES) 
    abort(404)

@app.route('/credits')
def credits():
    return render_template('credits.html', membres=PERSONNE)
    


if __name__ == '__main__':
    app.run(debug=True)
