# 4. Flask Backend (app.py)
from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from datetime import datetime
import os

app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///zoeys_hideout.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
CORS(app)  # Enable CORS for frontend requests

db = SQLAlchemy(app)

# Database Models
class Branch(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    website = db.Column(db.String(200))
    social_media = db.Column(db.String(200))
    database_system = db.Column(db.String(100))

class Customer(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    phone = db.Column(db.String(20), nullable=False)
    email = db.Column(db.String(100))
    address = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Order(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.String(20), unique=True, nullable=False)
    customer_id = db.Column(db.Integer, db.ForeignKey('customer.id'), nullable=False)
    order_type = db.Column(db.String(20), nullable=False)
    total_amount = db.Column(db.Float, nullable=False)
    status = db.Column(db.String(20), default='confirmed')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    customer = db.relationship('Customer', backref=db.backref('orders', lazy=True))

class OrderItem(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.Integer, db.ForeignKey('order.id'), nullable=False)
    item_name = db.Column(db.String(100), nullable=False)
    item_price = db.Column(db.Float, nullable=False)
    quantity = db.Column(db.Integer, nullable=False)
    category = db.Column(db.String(50))
    
    order = db.relationship('Order', backref=db.backref('items', lazy=True))

# API Routes
@app.route('/')
def index():
    return jsonify({
        "message": "Zoey's Hideout Backend API", 
        "status": "running",
        "endpoints": {
            "POST /api/orders": "Create new order",
            "GET /api/orders": "Get all orders", 
            "GET /api/orders/<order_id>": "Get specific order"
        }
    })

@app.route('/api/orders', methods=['POST'])
def create_order():
    try:
        data = request.json
        print(f"Received order data: {data}")
        
        # Create or get customer
        customer_data = data.get('customer', {})
        customer = Customer.query.filter_by(phone=customer_data.get('phone')).first()
        
        if not customer:
            customer = Customer(
                name=customer_data.get('name'),
                phone=customer_data.get('phone'),
                email=customer_data.get('email', ''),
                address=customer_data.get('address', '')
            )
            db.session.add(customer)
            db.session.flush()
        
        # Generate order ID
        order_id = f"ZH{datetime.now().strftime('%Y%m%d%H%M%S')}"
        
        # Create order
        order = Order(
            order_id=order_id,
            customer_id=customer.id,
            order_type=customer_data.get('orderType', 'dine-in'),
            total_amount=data.get('total', 0),
            status='confirmed'
        )
        db.session.add(order)
        db.session.flush()
        
        # Add order items
        for item in data.get('items', []):
            order_item = OrderItem(
                order_id=order.id,
                item_name=item.get('name'),
                item_price=item.get('price'),
                quantity=item.get('quantity'),
                category=item.get('category', '')
            )
            db.session.add(order_item)
        
        db.session.commit()
        print(f"Order created successfully with ID: {order_id}")
        
        return jsonify({
            'success': True,
            'order_id': order_id,
            'message': 'Order created successfully'
        }), 201
        
    except Exception as e:
        db.session.rollback()
        print(f"Error creating order: {str(e)}")
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/orders', methods=['GET'])
def get_orders():
    try:
        orders = Order.query.order_by(Order.created_at.desc()).all()
        orders_data = []
        
        for order in orders:
            order_data = {
                'id': order.order_id,
                'customer_name': order.customer.name,
                'customer_phone': order.customer.phone,
                'order_type': order.order_type,
                'total': order.total_amount,
                'status': order.status,
                'date': order.created_at.isoformat(),
                'items': []
            }
            
            for item in order.items:
                order_data['items'].append({
                    'name': item.item_name,
                    'price': item.item_price,
                    'quantity': item.quantity,
                    'category': item.category
                })
            
            orders_data.append(order_data)
        
        return jsonify({'success': True, 'orders': orders_data})
        
    except Exception as e:
        print(f"Error fetching orders: {str(e)}")
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/orders/<order_id>', methods=['GET'])
def get_order(order_id):
    try:
        order = Order.query.filter_by(order_id=order_id).first()
        if not order:
            return jsonify({'success': False, 'error': 'Order not found'}), 404
        
        order_data = {
            'id': order.order_id,
            'customer_name': order.customer.name,
            'customer_phone': order.customer.phone,
            'customer_email': order.customer.email,
            'customer_address': order.customer.address,
            'order_type': order.order_type,
            'total': order.total_amount,
            'status': order.status,
            'date': order.created_at.isoformat(),
            'items': []
        }
        
        for item in order.items:
            order_data['items'].append({
                'name': item.item_name,
                'price': item.item_price,
                'quantity': item.quantity,
                'category': item.category
            })
        
        return jsonify({'success': True, 'order': order_data})
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

# Initialize database
def create_tables():
    with app.app_context():
        db.create_all()
        
        # Add initial branch data if not exists
        if not Branch.query.first():
            branch = Branch(
                name="Zoey's Hideout",
                website="zoeyshideout.com",
                social_media="@zoeyshideout",
                database_system="Custom Flask API"
            )
            db.session.add(branch)
            db.session.commit()
            print("Initial branch data created")

if __name__ == '__main__':
    create_tables()
    print("🚀 Starting Zoey's Hideout Backend Server...")
    print("📊 Database: SQLite (zoeys_hideout.db)")
    print("🌐 Server: http://localhost:5000")
    print("📋 API Endpoints:")
    print("   - POST /api/orders (Create order)")
    print("   - GET /api/orders (Get all orders)")
    print("   - GET /api/orders/<id> (Get specific order)")
    app.run(debug=True, port=5000)




