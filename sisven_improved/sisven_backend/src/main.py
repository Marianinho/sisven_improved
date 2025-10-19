
import os
import sys
from dotenv import load_dotenv
import logging

# Configuração de logging
logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

# Carrega variáveis de ambiente do arquivo .env
load_dotenv()

# DON'S CHANGE THIS !!!
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from flask import Flask, send_from_directory
from flask_cors import CORS
from src.models.user import db
from src.routes.user import user_bp
from src.routes.auth import auth_bp
from src.routes.products import products_bp

app = Flask(__name__, static_folder=os.path.join(os.path.dirname(__file__), 'static'))

# 1. Segurança da SECRET_KEY: Usar variável de ambiente
SECRET_KEY = os.environ.get('SECRET_KEY', 'your-fallback-secret-key-if-not-set')
if SECRET_KEY == 'your-fallback-secret-key-if-not-set' and os.environ.get('FLASK_ENV') == 'production':
    logger.error("SECRET_KEY não definida em ambiente de produção!")
    raise RuntimeError("SECRET_KEY não definida em ambiente de produção!")
app.config['SECRET_KEY'] = SECRET_KEY

# 4. CORS com wildcard: Restringir origins
# Em produção, substitua '*' pelos domínios específicos do seu frontend
CORS_ORIGINS = os.environ.get('CORS_ORIGINS', '*').split(',')
CORS(app, origins=CORS_ORIGINS)

app.register_blueprint(user_bp, url_prefix='/')
app.register_blueprint(auth_bp, url_prefix='/api/auth')
app.register_blueprint(products_bp, url_prefix='/')

# uncomment if you need to use database
app.config['SQLALCHEMY_DATABASE_URI'] = f"sqlite:///{os.path.join(os.path.dirname(__file__), 'database', 'app.db')}"
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db.init_app(app)
with app.app_context():
    db.create_all()

@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve(path):
    static_folder_path = app.static_folder
    if static_folder_path is None:
            logger.error("Static folder not configured")
            return "Static folder not configured", 404

    if path != "" and os.path.exists(os.path.join(static_folder_path, path)):
        return send_from_directory(static_folder_path, path)
    else:
        index_path = os.path.join(static_folder_path, 'index.html')
        if os.path.exists(index_path):
            return send_from_directory(static_folder_path, 'index.html')
        else:
            logger.warning("index.html not found in static folder.")
            return "index.html not found", 404


if __name__ == '__main__':
    # 5. DEBUG = True em produção: Controlar via variável de ambiente
    DEBUG_MODE = os.environ.get('FLASK_DEBUG', 'False').lower() == 'true'
    logger.info("Servidor iniciado...") # Substituído print por logging.info
    app.run(host='0.0.0.0', port=5000, debug=DEBUG_MODE)


