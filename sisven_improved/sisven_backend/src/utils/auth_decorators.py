from functools import wraps
from flask import request, jsonify, g
import jwt
import os
import logging

# Configuração de logging
logger = logging.getLogger(__name__)

JWT_SECRET = os.environ.get("JWT_SECRET", "your-secret-key-change-in-production")

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        from src.models.user import User  # Importação local para evitar dependências circulares
        
        token = None

        if "Authorization" in request.headers:
            auth_header = request.headers["Authorization"]
            if " " in auth_header:
                token = auth_header.split(" ")[1]
            else:
                logger.warning("Formato de cabeçalho Authorization inválido.")
                return jsonify({"message": "Formato de token inválido!"}), 401

        if not token:
            logger.warning("Tentativa de acesso sem token JWT.")
            return jsonify({"message": "Token é necessário!"}), 401

        try:
            data = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
            current_user = User.query.get(data["user_id"])
            
            if not current_user:
                logger.warning(f"Usuário com ID {data.get('user_id')} não encontrado no banco de dados.")
                return jsonify({"message": "Usuário não encontrado!"}), 401
            
            if not current_user.is_active:
                logger.warning(f"Tentativa de acesso de usuário inativo: {current_user.email}")
                return jsonify({"message": "Usuário inativo!"}), 403
            
            # Injeta o usuário autenticado no contexto da requisição
            g.current_user = current_user
            
        except jwt.ExpiredSignatureError:
            logger.warning("Tentativa de acesso com token JWT expirado.")
            return jsonify({"message": "Token expirado!"}), 401
        except jwt.InvalidTokenError:
            logger.warning("Tentativa de acesso com token JWT inválido.")
            return jsonify({"message": "Token inválido!"}), 401
        except Exception as e:
            logger.error(f"Erro inesperado ao decodificar token: {str(e)}", exc_info=True)
            return jsonify({"message": f"Erro ao decodificar token: {str(e)}"}), 500

        return f(*args, **kwargs)

    return decorated


def seller_required(f):
    """Decorador para rotas que exigem que o usuário seja um vendedor"""
    @wraps(f)
    @token_required
    def decorated(*args, **kwargs):
        if not g.current_user.is_seller:
            logger.warning(f"Tentativa de acesso a rota de vendedor por usuário não vendedor: {g.current_user.email}")
            return jsonify({"message": "Acesso negado. Apenas vendedores podem acessar esta rota."}), 403
        return f(*args, **kwargs)
    return decorated


def admin_required(f):
    """Decorador para rotas que exigem que o usuário seja um administrador"""
    @wraps(f)
    @token_required
    def decorated(*args, **kwargs):
        if g.current_user.user_type != "admin":
            logger.warning(f"Tentativa de acesso a rota de administrador por usuário não admin: {g.current_user.email}")
            return jsonify({"message": "Acesso negado. Apenas administradores podem acessar esta rota."}), 403
        return f(*args, **kwargs)
    return decorated
