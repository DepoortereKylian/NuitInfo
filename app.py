from pathlib import Path

from flask import Flask, jsonify, render_template, request, session
from flask_session import Session
from cachelib import FileSystemCache

from config import Config
from museum import bp as museum_bp
from services.jeu import initialiser_session


def create_app(test_config=None):
    app = Flask(__name__, instance_relative_config=True)
    app.config.from_object(Config)
    if test_config:
        app.config.update(test_config)

    Path(app.instance_path).mkdir(parents=True, exist_ok=True)
    cache_dir = Path(app.config["SESSION_CACHE_DIR"])
    cache_dir.mkdir(parents=True, exist_ok=True)
    app.config["SESSION_CACHELIB"] = FileSystemCache(
        cache_dir=str(cache_dir),
        threshold=500,
        default_timeout=60 * 60 * 24 * 31,
        mode=0o600,
    )
    Session(app)
    app.register_blueprint(museum_bp)

    @app.before_request
    def preparer_session():
        initialiser_session()

    @app.context_processor
    def fournir_solde():
        return {"jetons": session.get("jetons", 100)}

    @app.errorhandler(404)
    def page_introuvable(_erreur):
        return render_template("404.html"), 404

    @app.errorhandler(413)
    def requete_trop_volumineuse(_erreur):
        if request.path.startswith("/api/"):
            return jsonify({"error": "La demande est trop longue. Réduis le contenu et réessaie."}), 413
        return render_template("413.html"), 413

    return app


app = create_app()

if __name__ == "__main__":
    app.run()