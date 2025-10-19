from flask import Blueprint, request, jsonify, g
from src.models.user import db
from src.models.product import Product, Sale, SaleItem, ProductReview
from src.utils.auth_decorators import token_required, seller_required
import logging

# Configuração de logging
logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")

products_bp = Blueprint("products", __name__)

@products_bp.route("/products", methods=["GET"])
def get_products():
    """Retorna lista de produtos (pública)"""
    try:
        category = request.args.get("category")
        search = request.args.get("search")
        
        query = Product.query.filter_by(is_active=True)
        
        if category:
            query = query.filter_by(category=category)
        
        if search:
            # SQLAlchemy's .ilike() method handles parameterization, preventing SQL injection
            query = query.filter(Product.name.ilike(f"%{search}%"))
        
        products = query.all()
        logging.info("Produtos buscados com sucesso.")
        
        return jsonify({
            "products": [product.to_dict() for product in products]
        }), 200
        
    except Exception as e:
        logging.error(f"Erro ao buscar produtos: {str(e)}", exc_info=True)
        return jsonify({"message": f"Erro ao buscar produtos: {str(e)}"}), 500

@products_bp.route("/products/<int:product_id>", methods=["GET"])
def get_product(product_id):
    """Retorna detalhes de um produto (pública)"""
    try:
        product = Product.query.get(product_id)
        
        if not product:
            logging.warning(f"Produto com ID {product_id} não encontrado.")
            return jsonify({"message": "Produto não encontrado"}), 404
        
        logging.info(f"Produto {product_id} buscado com sucesso.")
        return jsonify({"product": product.to_dict()}), 200
        
    except Exception as e:
        logging.error(f"Erro ao buscar produto {product_id}: {str(e)}", exc_info=True)
        return jsonify({"message": f"Erro ao buscar produto: {str(e)}"}), 500

@products_bp.route("/products", methods=["POST"])
@seller_required
def create_product():
    """Cria um novo produto (apenas vendedores autenticados)"""
    try:
        data = request.get_json()
        
        # Validar dados obrigatórios
        if not data.get("name") or not data.get("price"):
            logging.warning("Tentativa de criar produto com dados obrigatórios faltando.")
            return jsonify({"message": "Dados obrigatórios faltando (name, price)"}), 400
        
        # Criar novo produto usando o seller_id do usuário autenticado
        product = Product(
            name=data["name"],
            description=data.get("description", ""),
            price=float(data["price"]),
            stock_quantity=int(data.get("stock_quantity", 0)),
            category=data.get("category", ""),
            image_url=data.get("image_url", ""),
            seller_id=g.current_user.id  # Obtém o seller_id do usuário autenticado
        )
        
        db.session.add(product)
        db.session.commit()
        logging.info(f"Produto '{product.name}' criado com sucesso pelo vendedor {product.seller_id}.")
        
        return jsonify({
            "message": "Produto criado com sucesso",
            "product": product.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        logging.error(f"Erro ao criar produto: {str(e)}", exc_info=True)
        return jsonify({"message": f"Erro ao criar produto: {str(e)}"}), 500

@products_bp.route("/products/<int:product_id>", methods=["PUT"])
@seller_required
def update_product(product_id):
    """Atualiza um produto (apenas o vendedor dono do produto)"""
    try:
        product = Product.query.get(product_id)
        
        if not product:
            logging.warning(f"Tentativa de atualizar produto {product_id} não encontrado.")
            return jsonify({"message": "Produto não encontrado"}), 404
        
        # Verificar se o usuário autenticado é o dono do produto
        if product.seller_id != g.current_user.id:
            logging.warning(f"Usuário {g.current_user.id} tentou atualizar produto {product_id} de outro vendedor.")
            return jsonify({"message": "Você não tem permissão para atualizar este produto"}), 403
        
        data = request.get_json()
        
        # Atualizar campos
        if "name" in data:
            product.name = data["name"]
        if "description" in data:
            product.description = data["description"]
        if "price" in data:
            product.price = float(data["price"])
        if "stock_quantity" in data:
            product.stock_quantity = int(data["stock_quantity"])
        if "category" in data:
            product.category = data["category"]
        if "image_url" in data:
            product.image_url = data["image_url"]
        if "is_active" in data:
            product.is_active = data["is_active"]
        
        db.session.commit()
        logging.info(f"Produto {product_id} atualizado com sucesso.")
        
        return jsonify({
            "message": "Produto atualizado com sucesso",
            "product": product.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        logging.error(f"Erro ao atualizar produto {product_id}: {str(e)}", exc_info=True)
        return jsonify({"message": f"Erro ao atualizar produto: {str(e)}"}), 500

@products_bp.route("/products/<int:product_id>", methods=["DELETE"])
@seller_required
def delete_product(product_id):
    """Deleta um produto (soft delete, apenas o vendedor dono do produto)"""
    try:
        product = Product.query.get(product_id)
        
        if not product:
            logging.warning(f"Tentativa de deletar produto {product_id} não encontrado.")
            return jsonify({"message": "Produto não encontrado"}), 404
        
        # Verificar se o usuário autenticado é o dono do produto
        if product.seller_id != g.current_user.id:
            logging.warning(f"Usuário {g.current_user.id} tentou deletar produto {product_id} de outro vendedor.")
            return jsonify({"message": "Você não tem permissão para deletar este produto"}), 403
        
        product.is_active = False
        db.session.commit()
        logging.info(f"Produto {product_id} marcado como inativo (soft delete).")
        
        return jsonify({"message": "Produto removido com sucesso"}), 200
        
    except Exception as e:
        db.session.rollback()
        logging.error(f"Erro ao remover produto {product_id}: {str(e)}", exc_info=True)
        return jsonify({"message": f"Erro ao remover produto: {str(e)}"}), 500

@products_bp.route("/sales", methods=["POST"])
@token_required
def create_sale():
    """Cria uma nova venda (usuário autenticado)"""
    try:
        data = request.get_json()
        
        if not data.get("items"):
            logging.warning("Tentativa de criar venda sem itens.")
            return jsonify({"message": "Dados obrigatórios faltando (items)"}), 400
        
        # Calcular total
        total_amount = 0
        sale_items = []
        
        for item_data in data["items"]:
            product = Product.query.get(item_data["product_id"])
            
            if not product:
                logging.warning(f"Produto {item_data['product_id']} não encontrado durante criação de venda.")
                return jsonify({"message": f"Produto {item_data['product_id']} não encontrado"}), 404
            
            if product.stock_quantity < item_data["quantity"]:
                logging.warning(f"Estoque insuficiente para o produto {product.name} (ID: {product.id}).")
                return jsonify({"message": f"Estoque insuficiente para {product.name}"}), 400
            
            subtotal = product.price * item_data["quantity"]
            total_amount += subtotal
            
            sale_items.append({
                "product": product,
                "quantity": item_data["quantity"],
                "unit_price": product.price,
                "subtotal": subtotal
            })
        
        # Criar venda usando o user_id do usuário autenticado
        sale = Sale(
            user_id=g.current_user.id,  # Obtém o user_id do usuário autenticado
            total_amount=total_amount,
            payment_method=data.get("payment_method", "credit_card"),
            status="completed"
        )
        
        db.session.add(sale)
        db.session.flush()
        
        # Criar itens da venda e atualizar estoque
        for item_data in sale_items:
            sale_item = SaleItem(
                sale_id=sale.id,
                product_id=item_data["product"].id,
                quantity=item_data["quantity"],
                unit_price=item_data["unit_price"],
                subtotal=item_data["subtotal"]
            )
            db.session.add(sale_item)
            
            # Atualizar estoque
            item_data["product"].stock_quantity -= item_data["quantity"]
        
        db.session.commit()
        logging.info(f"Venda {sale.id} criada com sucesso para o usuário {sale.user_id}.")
        
        return jsonify({
            "message": "Venda realizada com sucesso",
            "sale": sale.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        logging.error(f"Erro ao criar venda: {str(e)}", exc_info=True)
        return jsonify({"message": f"Erro ao criar venda: {str(e)}"}), 500

@products_bp.route("/sales", methods=["GET"])
@token_required
def get_sales():
    """Retorna lista de vendas do usuário autenticado"""
    try:
        # Retorna apenas as vendas do usuário autenticado
        sales = Sale.query.filter_by(user_id=g.current_user.id).order_by(Sale.created_at.desc()).all()
        logging.info(f"Vendas buscadas com sucesso para o usuário {g.current_user.id}.")
        
        return jsonify({
            "sales": [sale.to_dict() for sale in sales]
        }), 200
        
    except Exception as e:
        logging.error(f"Erro ao buscar vendas: {str(e)}", exc_info=True)
        return jsonify({"message": f"Erro ao buscar vendas: {str(e)}"}), 500

@products_bp.route("/products/<int:product_id>/reviews", methods=["POST"])
@token_required
def create_review(product_id):
    """Cria uma avaliação de produto (usuário autenticado)"""
    try:
        data = request.get_json()
        
        if not data.get("rating"):
            logging.warning("Tentativa de criar avaliação sem rating.")
            return jsonify({"message": "Dados obrigatórios faltando (rating)"}), 400
        
        if not 1 <= int(data["rating"]) <= 5:
            logging.warning(f"Avaliação inválida para produto {product_id}: {data.get('rating')}.")
            return jsonify({"message": "Avaliação deve ser entre 1 e 5"}), 400
        
        # Criar avaliação usando o user_id do usuário autenticado
        review = ProductReview(
            product_id=product_id,
            user_id=g.current_user.id,  # Obtém o user_id do usuário autenticado
            rating=int(data["rating"]),
            comment=data.get("comment", "")
        )
        
        db.session.add(review)
        db.session.commit()
        logging.info(f"Avaliação criada para o produto {product_id} pelo usuário {review.user_id}.")
        
        return jsonify({
            "message": "Avaliação criada com sucesso",
            "review": review.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        logging.error(f"Erro ao criar avaliação para produto {product_id}: {str(e)}", exc_info=True)
        return jsonify({"message": f"Erro ao criar avaliação: {str(e)}"}), 500

@products_bp.route("/products/<int:product_id>/reviews", methods=["GET"])
def get_reviews(product_id):
    """Retorna avaliações de um produto (pública)"""
    try:
        reviews = ProductReview.query.filter_by(product_id=product_id).order_by(ProductReview.created_at.desc()).all()
        logging.info(f"Avaliações buscadas para o produto {product_id}.")
        
        return jsonify({
            "reviews": [review.to_dict() for review in reviews]
        }), 200
        
    except Exception as e:
        logging.error(f"Erro ao buscar avaliações para produto {product_id}: {str(e)}", exc_info=True)
        return jsonify({"message": f"Erro ao buscar avaliações: {str(e)}"}), 500
