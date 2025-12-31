from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
import pymysql
import json
import os
import random
import string
from datetime import datetime

# Configure PyMySQL as the MySQL driver
pymysql.install_as_MySQLdb()

app = Flask(__name__)
CORS(app)

# --- MYSQL CONFIGURATION ---
# Change these values to match your MySQL setup
MYSQL_USER = 'root'
MYSQL_PASSWORD = '9989905552'
MYSQL_HOST = 'localhost'
MYSQL_DB = 'leftover_bites'

# Construct the connection URI
# Example: mysql+pymysql://root:password@localhost/leftover_bites
app.config['SQLALCHEMY_DATABASE_URI'] = f'mysql+pymysql://{MYSQL_USER}:{MYSQL_PASSWORD}@{MYSQL_HOST}/{MYSQL_DB}'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

# --- MODELS ---
class User(db.Model):
    __tablename__ = 'users'
    id = db.Column(db.String(50), primary_key=True)
    name = db.Column(db.String(100))
    email = db.Column(db.String(100), unique=True)
    password = db.Column(db.String(100))

class Product(db.Model):
    __tablename__ = 'products'
    id = db.Column(db.String(50), primary_key=True)
    name = db.Column(db.String(100))
    vendor = db.Column(db.String(100))
    originalPrice = db.Column(db.Float)
    price = db.Column(db.Float)
    qty = db.Column(db.Integer)
    pickupTime = db.Column(db.String(50))
    image = db.Column(db.Text)
    description = db.Column(db.Text)
    expiryDate = db.Column(db.String(100))

class Order(db.Model):
    __tablename__ = 'orders'
    id = db.Column(db.String(50), primary_key=True)
    items = db.Column(db.Text) # Storing as JSON string
    total = db.Column(db.Float)
    address = db.Column(db.Text)
    date = db.Column(db.String(100))
    status = db.Column(db.String(50))

class CartItem(db.Model):
    __tablename__ = 'cart_items'
    id = db.Column(db.String(50), primary_key=True)
    name = db.Column(db.String(100))
    vendor = db.Column(db.String(100))
    originalPrice = db.Column(db.Float)
    price = db.Column(db.Float)
    qty = db.Column(db.Integer)
    pickupTime = db.Column(db.String(50))
    image = db.Column(db.Text)
    description = db.Column(db.Text)
    expiryDate = db.Column(db.String(100))

# --- DATABASE SETUP & MIGRATION ---

def init_mysql_db():
    try:
        # Create database if it doesn't exist
        connection = pymysql.connect(host=MYSQL_HOST, user=MYSQL_USER, password=MYSQL_PASSWORD)
        cursor = connection.cursor()
        cursor.execute(f"CREATE DATABASE IF NOT EXISTS {MYSQL_DB}")
        connection.close()
        print(f"✅ Database '{MYSQL_DB}' confirmed/created.")
    except Exception as e:
        print(f"⚠️ Warning: Could not pre-create database via script. Ensure it exists. Error: {e}")

# --- ROUTES ---

@app.route('/login', methods=['POST'])
def login():
    data = request.json
    user = User.query.filter_by(email=data.get('email'), password=data.get('password')).first()
    if user:
        return jsonify({"success": True, "user": {"id": user.id, "name": user.name, "email": user.email}})
    return jsonify({"success": False, "message": "Invalid credentials"}), 401

@app.route('/signup', methods=['POST'])
def signup():
    data = request.json
    if User.query.filter_by(email=data.get('email')).first():
        return jsonify({"success": False, "message": "User already exists"}), 400
    
    new_user = User(
        id=str(int(datetime.now().timestamp())),
        name=data.get('name'),
        email=data.get('email'),
        password=data.get('password')
    )
    db.session.add(new_user)
    db.session.commit()
    return jsonify({"success": True, "user": {"id": new_user.id, "name": new_user.name, "email": new_user.email}}), 201

@app.route('/products', methods=['GET'])
def get_products():
    products = Product.query.all()
    return jsonify([{
        "id": p.id, "name": p.name, "vendor": p.vendor, "originalPrice": p.originalPrice,
        "price": p.price, "qty": p.qty, "pickupTime": p.pickupTime, "image": p.image,
        "description": p.description, "expiryDate": p.expiryDate
    } for p in products])

@app.route('/products/<id>', methods=['GET'])
def get_product(id):
    p = Product.query.get(id)
    if p:
        return jsonify({
            "id": p.id, "name": p.name, "vendor": p.vendor, "originalPrice": p.originalPrice,
            "price": p.price, "qty": p.qty, "pickupTime": p.pickupTime, "image": p.image,
            "description": p.description, "expiryDate": p.expiryDate
        })
    return jsonify({"message": "Product not found"}), 404

@app.route('/products', methods=['POST'])
def add_product():
    data = request.json
    new_p = Product(
        id=str(int(datetime.now().timestamp())),
        name=data.get('name'), vendor=data.get('vendor'),
        originalPrice=data.get('originalPrice'), price=data.get('price'),
        qty=data.get('qty'), pickupTime=data.get('pickupTime'),
        image=data.get('image'), description=data.get('description'),
        expiryDate=data.get('expiryDate', datetime.now().isoformat())
    )
    db.session.add(new_p)
    db.session.commit()
    return jsonify({"id": new_p.id}), 201

@app.route('/orders', methods=['GET'])
def get_orders():
    orders = Order.query.all()
    return jsonify([{
        "id": o.id, "items": json.loads(o.items), "total": o.total,
        "address": o.address, "date": o.date, "status": o.status
    } for o in orders])

@app.route('/orders', methods=['POST'])
def create_order():
    data = request.json
    new_o = Order(
        id=''.join(random.choices(string.ascii_lowercase + string.digits, k=9)),
        items=json.dumps(data.get('items')),
        total=data.get('total'),
        address=data.get('address'),
        date=datetime.now().isoformat(),
        status='Pending'
    )
    db.session.add(new_o)
    CartItem.query.delete() # Clear cart after order
    db.session.commit()
    return jsonify({"id": new_o.id}), 201

@app.route('/cart', methods=['GET'])
def get_cart():
    items = CartItem.query.all()
    return jsonify([{
        "id": i.id, "name": i.name, "vendor": i.vendor, "originalPrice": i.originalPrice,
        "price": i.price, "qty": i.qty, "pickupTime": i.pickupTime, "image": i.image,
        "description": i.description, "expiryDate": i.expiryDate
    } for i in items])

@app.route('/cart', methods=['POST'])
def add_to_cart():
    data = request.json
    existing = CartItem.query.get(str(data.get('id')))
    if existing:
        existing.qty += data.get('qty', 1)
    else:
        new_item = CartItem(
            id=str(data.get('id')), name=data.get('name'), vendor=data.get('vendor'),
            originalPrice=data.get('originalPrice'), price=data.get('price'),
            qty=data.get('qty', 1), pickupTime=data.get('pickupTime'),
            image=data.get('image'), description=data.get('description'),
            expiryDate=data.get('expiryDate', '')
        )
        db.session.add(new_item)
    db.session.commit()
    return get_cart()

@app.route('/cart/<id>', methods=['DELETE'])
def remove_from_cart(id):
    item = CartItem.query.get(id)
    if item:
        db.session.delete(item)
        db.session.commit()
        return jsonify({"success": True})
    return jsonify({"success": False}), 404

@app.route('/cart/<id>', methods=['PATCH'])
def update_cart_item(id):
    item = CartItem.query.get(id)
    if item:
        data = request.json
        if 'qty' in data: item.qty = data['qty']
        db.session.commit()
        return jsonify({"success": True})
    return jsonify({"success": False}), 404

if __name__ == '__main__':
    # Initialize MySQL DB and Tables
    init_mysql_db()
    with app.app_context():
        try:
            db.create_all()
        except Exception as e:
            print(f"❌ Error during SQLAlchemy setup: {e}")
            
    print(f"🚀 MySQL Backend running at http://localhost:3001")
    app.run(port=3001, debug=True)
