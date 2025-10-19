from flask import Blueprint, jsonify, request, g
from src.models.user import User, db
from src.utils.auth_decorators import token_required, admin_required
import logging

# Configuração de logging
logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")

user_bp = Blueprint("user", __name__)

@user_bp.route("/users", methods=["GET"])
@admin_required
def get_users():
    """Retorna lista de todos os usuários (apenas administradores)"""
    try:
        users = User.query.all()
        logging.info(f"Todos os usuários foram buscados com sucesso por admin {g.current_user.id}.")
        return jsonify({"users": [user.to_dict() for user in users]}), 200
    except Exception as e:
        logging.error(f"Erro ao buscar usuários: {str(e)}", exc_info=True)
        return jsonify({"message": f"Erro ao buscar usuários: {str(e)}"}), 500

@user_bp.route("/users/me", methods=["GET"])
@token_required
def get_current_user():
    """Retorna os dados do usuário autenticado"""
    try:
        logging.info(f"Usuário {g.current_user.id} buscou seus próprios dados.")
        return jsonify({"user": g.current_user.to_dict()}), 200
    except Exception as e:
        logging.error(f"Erro ao buscar dados do usuário autenticado: {str(e)}", exc_info=True)
        return jsonify({"message": f"Erro ao buscar dados do usuário: {str(e)}"}), 500

@user_bp.route("/users/<int:user_id>", methods=["GET"])
@token_required
def get_user(user_id):
    """Retorna dados de um usuário específico (usuário autenticado ou administrador)"""
    try:
        # Permite que o usuário veja seus próprios dados ou que um admin veja qualquer usuário
        if g.current_user.id != user_id and g.current_user.user_type != "admin":
            logging.warning(f"Usuário {g.current_user.id} tentou acessar dados do usuário {user_id} sem permissão.")
            return jsonify({"message": "Você não tem permissão para acessar os dados deste usuário"}), 403
        
        user = User.query.get_or_404(user_id)
        logging.info(f"Usuário com ID {user_id} buscado com sucesso.")
        return jsonify({"user": user.to_dict()}), 200
    except Exception as e:
        logging.error(f"Erro ao buscar usuário {user_id}: {str(e)}", exc_info=True)
        return jsonify({"message": f"Erro ao buscar usuário: {str(e)}"}), 500

@user_bp.route("/users/me", methods=["PUT"])
@token_required
def update_current_user():
    """Atualiza os dados do usuário autenticado"""
    try:
        user = g.current_user
        data = request.json
        
        # Atualizar campos permitidos
        if "name" in data:
            user.name = data["name"]
        if "phone" in data:
            user.phone = data["phone"]
        if "address" in data:
            user.address = data["address"]
        if "city" in data:
            user.city = data["city"]
        if "state" in data:
            user.state = data["state"]
        if "zip_code" in data:
            user.zip_code = data["zip_code"]
        if "business_name" in data and user.is_seller:
            user.business_name = data["business_name"]
        if "business_document" in data and user.is_seller:
            user.business_document = data["business_document"]
        
        db.session.commit()
        logging.info(f"Usuário {user.id} atualizou seus próprios dados.")
        return jsonify({"message": "Dados atualizados com sucesso", "user": user.to_dict()}), 200
    except Exception as e:
        db.session.rollback()
        logging.error(f"Erro ao atualizar dados do usuário autenticado: {str(e)}", exc_info=True)
        return jsonify({"message": f"Erro ao atualizar dados do usuário: {str(e)}"}), 500

@user_bp.route("/users/<int:user_id>", methods=["PUT"])
@admin_required
def update_user(user_id):
    """Atualiza os dados de um usuário específico (apenas administradores)"""
    try:
        user = User.query.get_or_404(user_id)
        data = request.json
        
        # Administradores podem atualizar qualquer campo
        if "name" in data:
            user.name = data["name"]
        if "email" in data:
            user.email = data["email"]
        if "cpf" in data:
            user.cpf = data["cpf"]
        if "user_type" in data:
            user.user_type = data["user_type"]
        if "is_seller" in data:
            user.is_seller = data["is_seller"]
        if "is_active" in data:
            user.is_active = data["is_active"]
        if "phone" in data:
            user.phone = data["phone"]
        if "address" in data:
            user.address = data["address"]
        if "city" in data:
            user.city = data["city"]
        if "state" in data:
            user.state = data["state"]
        if "zip_code" in data:
            user.zip_code = data["zip_code"]
        
        db.session.commit()
        logging.info(f"Admin {g.current_user.id} atualizou o usuário {user_id}.")
        return jsonify({"message": "Usuário atualizado com sucesso", "user": user.to_dict()}), 200
    except Exception as e:
        db.session.rollback()
        logging.error(f"Erro ao atualizar usuário {user_id}: {str(e)}", exc_info=True)
        return jsonify({"message": f"Erro ao atualizar usuário: {str(e)}"}), 500

@user_bp.route("/users/<int:user_id>", methods=["DELETE"])
@admin_required
def delete_user(user_id):
    """Deleta um usuário (apenas administradores)"""
    try:
        user = User.query.get_or_404(user_id)
        
        # Prevenir que um admin delete a si mesmo
        if user.id == g.current_user.id:
            logging.warning(f"Admin {g.current_user.id} tentou deletar a si mesmo.")
            return jsonify({"message": "Você não pode deletar sua própria conta"}), 400
        
        # Soft delete: marcar como inativo em vez de deletar permanentemente
        user.is_active = False
        db.session.commit()
        logging.info(f"Admin {g.current_user.id} marcou o usuário {user_id} como inativo (soft delete).")
        return jsonify({"message": "Usuário desativado com sucesso"}), 200
    except Exception as e:
        db.session.rollback()
        logging.error(f"Erro ao deletar usuário {user_id}: {str(e)}", exc_info=True)
        return jsonify({"message": f"Erro ao deletar usuário: {str(e)}"}), 500
