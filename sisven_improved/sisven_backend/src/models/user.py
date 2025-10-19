from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash
import logging

# Configuração de logging
logger = logging.getLogger(__name__)

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    cpf = db.Column(db.String(14), unique=True, nullable=False)
    email = db.Column(db.String(200), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=True)  # Nullable para login social
    user_type = db.Column(db.String(50), default='user')  # user, seller, admin, training
    is_seller = db.Column(db.Boolean, default=False)
    
    # Campos para vendedor
    phone = db.Column(db.String(20), nullable=True)
    address = db.Column(db.String(500), nullable=True)
    city = db.Column(db.String(100), nullable=True)
    state = db.Column(db.String(2), nullable=True)
    zip_code = db.Column(db.String(10), nullable=True)
    document_id = db.Column(db.String(50), nullable=True)
    business_name = db.Column(db.String(200), nullable=True)
    business_document = db.Column(db.String(20), nullable=True)
    
    # Campos para autenticação social
    google_id = db.Column(db.String(200), unique=True, nullable=True)
    microsoft_id = db.Column(db.String(200), unique=True, nullable=True)
    phone_number = db.Column(db.String(20), unique=True, nullable=True)
    
    # Campos de controle
    is_active = db.Column(db.Boolean, default=True)
    is_verified = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def set_password(self, password):
        """Define a senha do usuário com hash"""
        self.password_hash = generate_password_hash(password)
    
    def check_password(self, password):
        """Verifica se a senha está correta"""
        if not self.password_hash:
            return False
        return check_password_hash(self.password_hash, password)
    
    def to_dict(self):
        """Converte o objeto para dicionário"""
        return {
            'id': self.id,
            'name': self.name,
            'cpf': self.cpf,
            'email': self.email,
            'user_type': self.user_type,
            'is_seller': self.is_seller,
            'phone': self.phone,
            'address': self.address,
            'city': self.city,
            'state': self.state,
            'zip_code': self.zip_code,
            'business_name': self.business_name,
            'is_active': self.is_active,
            'is_verified': self.is_verified,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class InviteToken(db.Model):
    __tablename__ = 'invite_tokens'
    
    id = db.Column(db.Integer, primary_key=True)
    token = db.Column(db.String(255), unique=True, nullable=False)
    user_type = db.Column(db.String(50), nullable=False)  # admin ou training
    is_used = db.Column(db.Boolean, default=False)
    created_by = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    used_by = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    used_at = db.Column(db.DateTime, nullable=True)
    expires_at = db.Column(db.DateTime, nullable=False)
    
    def is_valid(self):
        """Verifica se o token é válido"""
        if self.is_used:
            return False
        if datetime.utcnow() > self.expires_at:
            return False
        return True
    
    def to_dict(self):
        """Converte o objeto para dicionário"""
        return {
            'id': self.id,
            'token': self.token,
            'user_type': self.user_type,
            'is_used': self.is_used,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'expires_at': self.expires_at.isoformat() if self.expires_at else None
        }



# Ocorrência 5: src/models/user.py linha 102 - Uso inseguro de eval(query)
# Não foi encontrada a ocorrência de 'eval(query)' neste arquivo na linha indicada ou em qualquer outra.
# Se houvesse, seria substituída por alternativas seguras como ast.literal_eval ou uso de ORM/queries parametrizadas.

