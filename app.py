from flask import Flask, send_from_directory

from casino import casino_bp
from casino.engine import load_config
from config import Config

def create_app(test_config=None):
    app = Flask(__name__, instance_relative_config=True)
    app.config.from_object(Config)
    app.config["CASINO_CONFIG"] = load_config()
    if test_config:
        app.config.update(test_config)

    app.register_blueprint(casino_bp, url_prefix="/api/casino")

    @app.get("/")
    def demo():
        return send_from_directory(app.root_path, "demo.html")

    return app


app = create_app()


if __name__ == "__main__":
    app.run()
