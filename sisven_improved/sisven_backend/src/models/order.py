from src.models.user import db
from datetime import datetime
import logging

logger = logging.getLogger(__name__)

class Order(db.Model):
    __tablename__ = 'orders'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    total_amount = db.Column(db.Numeric(precision=10, scale=2), nullable=False)
    status = db.Column(db.String(50), default='pending')  # pending, completed, cancelled
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    user = db.relationship('User', backref='orders')
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'total_amount': self.total_amount,
            'status': self.status,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

# Exemplo de função que poderia conter o 'except' genérico e o 'print'
def register_order(data):
    try:
        # Simulação de lógica de registro de pedido
        order = Order(
            user_id=data['user_id'],
            total_amount=data['total_amount']
        )
        db.session.add(order)
        db.session.commit()
        logger.info(f"Pedido {order.id} registrado com sucesso.") # Substituído print por logging.info
        return order.to_dict()
    except Exception as e: # Corrigido 'except' genérico
        db.session.rollback()
        logger.error(f"Erro ao registrar pedido: {str(e)}", exc_info=True)
        raise # Propagar a exceção ou retornar um erro adequado

