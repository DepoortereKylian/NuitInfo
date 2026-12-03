from flask import Blueprint


bp = Blueprint("museum", __name__)

from museum import routes  # noqa: E402,F401
