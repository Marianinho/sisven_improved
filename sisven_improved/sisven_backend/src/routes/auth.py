from flask import Blueprint, request, jsonify, session, redirect, url_for
from src.models.user import db, User, InviteToken
from datetime import datetime, timedelta
import jwt
import os
import re
import secrets
from src.utils.auth_decorators import token_required
from dotenv import load_dotenv
import logging

# Carrega variáveis de ambiente do arquivo .env
load_dotenv()

# Configuração de logging
logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")

auth_bp = Blueprint("auth", __name__)

# Chave secreta para JWT (deve ser armazenada em variável de ambiente em produção)
JWT_SECRET = os.environ.get("JWT_SECRET", "your-secret-jwt-key-fallback")
if JWT_SECRET == "your-secret-jwt-key-fallback" and os.environ.get("FLASK_ENV") == "production":
    logging.error("JWT_SECRET não definida em ambiente de produção!")
    # Em um ambiente real, você pode querer levantar uma exceção ou sair

def validate_cpf(cpf):
    """Valida o formato e os dígitos verificadores do CPF"""
    cpf = re.sub(r"\D", "", cpf)

    if not cpf or len(cpf) != 11 or len(set(cpf)) == 1: # Verifica se tem 11 dígitos e não são todos iguais
        return False

    # Valida o primeiro dígito verificador
    sum_digits = 0
    for i in range(9):
        sum_digits += int(cpf[i]) * (10 - i)
    first_verifier = 11 - (sum_digits % 11)
    if first_verifier > 9: first_verifier = 0
    if not (first_verifier == int(cpf[9])):
        return False

    # Valida o segundo dígito verificador
    sum_digits = 0
    for i in range(10):
        sum_digits += int(cpf[i]) * (11 - i)
    second_verifier = 11 - (sum_digits % 11)
    if second_verifier > 9: second_verifier = 0
    if not (second_verifier == int(cpf[10])):
        return False

    return True

def validate_email(email):
    """Valida o formato do e-mail"""
    pattern = r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
    return re.match(pattern, email) is not None

def generate_token(user_id):
    """Gera um token JWT para o usuário"""
    payload = {
        "user_id": user_id,
        "exp": datetime.utcnow() + timedelta(days=7)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")

@auth_bp.route("/register", methods=["POST"])
def register():
    """Rota para cadastro de usuário"""
    try:
        data = request.get_json()
        
        # Validar dados obrigatórios
        if not data.get("name") or not data.get("cpf") or not data.get("email") or not data.get("password"):
            logging.warning("Tentativa de registro com dados obrigatórios faltando.")
            return jsonify({"message": "Dados obrigatórios faltando"}), 400
        
        # Validar CPF
        if not validate_cpf(data["cpf"]):
            logging.warning(f"Tentativa de registro com CPF inválido: {data.get('cpf')}")
            return jsonify({"message": "CPF inválido"}), 400
        
        # Validar e-mail
        if not validate_email(data["email"]):
            logging.warning(f"Tentativa de registro com e-mail inválido: {data.get('email')}")
            return jsonify({"message": "E-mail inválido"}), 400
        
        # Validar senha
        if len(data["password"]) < 6:
            logging.warning("Tentativa de registro com senha muito curta.")
            return jsonify({"message": "A senha deve ter no mínimo 6 caracteres"}), 400
        
        # Verificar se CPF já existe
        cpf_clean = re.sub(r"\D", "", data["cpf"])
        if User.query.filter_by(cpf=cpf_clean).first():
            logging.warning(f"Tentativa de registro com CPF já cadastrado: {cpf_clean}")
            return jsonify({"message": "CPF já cadastrado"}), 400
        
        # Verificar se e-mail já existe
        if User.query.filter_by(email=data["email"]).first():
            logging.warning(f"Tentativa de registro com e-mail já cadastrado: {data.get('email')}")
            return jsonify({"message": "E-mail já cadastrado"}), 400
        
        # Criar novo usuário
        user = User(
            name=data["name"],
            cpf=cpf_clean,
            email=data["email"],
            user_type="user",
            is_seller=data.get("isSeller", False)
        )
        user.set_password(data["password"])
        
        # Se for vendedor, adicionar informações extras
        if data.get("isSeller"):
            user.phone = data.get("phone", "")
            user.address = data.get("address", "")
            user.city = data.get("city", "")
            user.state = data.get("state", "")
            user.zip_code = re.sub(r"\D", "", data.get("zipCode", ""))
            user.document_id = data.get("documentId", "")
            user.business_name = data.get("businessName", "")
            user.business_document = data.get("businessDocument", "")
        
        db.session.add(user)
        db.session.commit()
        logging.info(f"Usuário {user.email} registrado com sucesso.")
        
        return jsonify({
            "message": "Cadastro realizado com sucesso",
            "user": user.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        logging.error(f"Erro ao cadastrar usuário: {str(e)}", exc_info=True)
        return jsonify({"message": f"Erro ao cadastrar usuário: {str(e)}"}), 500

@auth_bp.route("/login", methods=["POST"])
def login():
    """Rota para login com CPF e senha"""
    try:
        data = request.get_json()
        
        if not data.get("cpf") or not data.get("password"):
            logging.warning("Tentativa de login com CPF ou senha faltando.")
            return jsonify({"message": "CPF e senha são obrigatórios"}), 400
        
        # Limpar CPF
        cpf_clean = re.sub(r"\D", "", data["cpf"])
        
        # Buscar usuário
        user = User.query.filter_by(cpf=cpf_clean).first()
        
        if not user or not user.check_password(data["password"]):
            logging.warning(f"Tentativa de login falhou para CPF: {cpf_clean} (credenciais inválidas).")
            return jsonify({"message": "CPF ou senha incorretos"}), 401
        
        if not user.is_active:
            logging.warning(f"Tentativa de login falhou para CPF: {cpf_clean} (usuário inativo).")
            return jsonify({"message": "Usuário inativo"}), 403
        
        # Gerar token
        token = generate_token(user.id)
        logging.info(f"Usuário {user.email} logado com sucesso.")
        
        return jsonify({
            "message": "Login realizado com sucesso",
            "token": token,
            "user": user.to_dict()
        }), 200
        
    except Exception as e:
        logging.error(f"Erro ao fazer login: {str(e)}", exc_info=True)
        return jsonify({"message": f"Erro ao fazer login: {str(e)}"}), 500

@auth_bp.route("/forgot-password", methods=["POST"])
def forgot_password():
    """Rota para recuperação de senha"""
    try:
        data = request.get_json()
        
        if not data.get("email"):
            logging.warning("Tentativa de recuperação de senha sem e-mail.")
            return jsonify({"message": "E-mail é obrigatório"}), 400
        
        user = User.query.filter_by(email=data["email"]).first()
        
        # Por segurança, sempre retornar sucesso mesmo se o e-mail não existir
        if user:
            logging.info(f"Solicitação de recuperação de senha para {user.email}.")
            # Aqui você implementaria o envio de e-mail com token de recuperação
            # Por enquanto, apenas retornamos sucesso
            pass
        else:
            logging.info(f"Solicitação de recuperação de senha para e-mail não encontrado: {data.get('email')}.")
        
        return jsonify({
            "message": "Se o e-mail estiver cadastrado, você receberá instruções para recuperar sua senha"
        }), 200
        
    except Exception as e:
        logging.error(f"Erro ao processar solicitação de recuperação de senha: {str(e)}", exc_info=True)
        return jsonify({"message": f"Erro ao processar solicitação: {str(e)}"}), 500

@auth_bp.route("/create-invite", methods=["POST"])
@token_required
def create_invite():
    """Rota para criar token de convite (apenas para admins)"""
    try:
        # Aqui você verificaria se o usuário é admin
        data = request.get_json()
        
        if not data.get("user_type") or data["user_type"] not in ["admin", "training"]:
            logging.warning(f"Tentativa de criar convite com tipo de usuário inválido: {data.get('user_type')}.")
            return jsonify({"message": "Tipo de usuário inválido"}), 400
        
        # Gerar token único
        token = secrets.token_urlsafe(32)
        
        # Criar convite
        invite = InviteToken(
            token=token,
            user_type=data["user_type"],
            created_by=1,  # Aqui você usaria o ID do usuário logado
            expires_at=datetime.utcnow() + timedelta(days=7)
        )
        
        db.session.add(invite)
        db.session.commit()
        logging.info(f"Token de convite criado para {invite.user_type}.")
        
        return jsonify({
            "message": "Token de convite criado com sucesso",
            "token": token,
            "invite_url": f"/register?invite={token}"
        }), 201
        
    except Exception as e:
        db.session.rollback()
        logging.error(f"Erro ao criar convite: {str(e)}", exc_info=True)
        return jsonify({"message": f"Erro ao criar convite: {str(e)}"}), 500

@auth_bp.route("/validate-invite/<token>", methods=["GET"])
def validate_invite(token):
    """Rota para validar token de convite"""
    try:
        invite = InviteToken.query.filter_by(token=token).first()
        
        if not invite:
            logging.warning(f"Tentativa de validar token de convite inválido: {token}.")
            return jsonify({"message": "Token inválido", "valid": False}), 404
        
        if not invite.is_valid():
            logging.warning(f"Tentativa de validar token de convite expirado ou utilizado: {token}.")
            return jsonify({"message": "Token expirado ou já utilizado", "valid": False}), 400
        
        logging.info(f"Token de convite {token} validado com sucesso.")
        return jsonify({
            "valid": True,
            "user_type": invite.user_type
        }), 200
        
    except Exception as e:
        logging.error(f"Erro ao validar convite: {str(e)}", exc_info=True)
        return jsonify({"message": f"Erro ao validar convite: {str(e)}"}), 500

@auth_bp.route("/test-protected", methods=["GET"])
@token_required
def test_protected_route():
    logging.info("Acesso à rota protegida testada com sucesso.")
    return jsonify({"message": "Você acessou uma rota protegida!"}), 200

