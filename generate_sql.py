import json
import os

DB_JSON_PATH = 'db.json'
SQL_OUTPUT_PATH = 'leftover_bites_dump.sql'
DATABASE_NAME = 'leftover_bites'

def generate_sql():
    if not os.path.exists(DB_JSON_PATH):
        print(f"❌ Error: {DB_JSON_PATH} not found!")
        return

    with open(DB_JSON_PATH, 'r') as f:
        data = json.load(f)

    sql_content = [
        f"CREATE DATABASE IF NOT EXISTS {DATABASE_NAME};",
        f"USE {DATABASE_NAME};",
        "\n",
        "-- Tables Creation",
        """CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100),
    email VARCHAR(100) UNIQUE,
    password VARCHAR(100)
);""",
        """CREATE TABLE IF NOT EXISTS products (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100),
    vendor VARCHAR(100),
    originalPrice FLOAT,
    price FLOAT,
    qty INT,
    pickupTime VARCHAR(50),
    image TEXT,
    description TEXT,
    expiryDate VARCHAR(100)
);""",
        """CREATE TABLE IF NOT EXISTS orders (
    id VARCHAR(50) PRIMARY KEY,
    items TEXT,
    total FLOAT,
    address TEXT,
    date VARCHAR(100),
    status VARCHAR(50)
);""",
        """CREATE TABLE IF NOT EXISTS cart_items (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100),
    vendor VARCHAR(100),
    originalPrice FLOAT,
    price FLOAT,
    qty INT,
    pickupTime VARCHAR(50),
    image TEXT,
    description TEXT,
    expiryDate VARCHAR(100)
);""",
        "\n",
        "-- Data Insertion",
    ]

    # Users
    for u in data.get('users', []):
        sql_content.append(f"INSERT IGNORE INTO users (id, name, email, password) VALUES ('{u['id']}', '{u['name']}', '{u['email']}', '{u['password']}');")

    # Products
    for p in data.get('products', []):
        desc = p['description'].replace("'", "''")
        expiry = p.get('expiryDate', '')
        sql_content.append(f"INSERT IGNORE INTO products (id, name, vendor, originalPrice, price, qty, pickupTime, image, description, expiryDate) VALUES ('{p['id']}', '{p['name']}', '{p['vendor']}', {p['originalPrice']}, {p['price']}, {p['qty']}, '{p['pickupTime']}', '{p['image']}', '{desc}', '{expiry}');")

    # Orders
    for o in data.get('orders', []):
        address = o['address'].replace("'", "''")
        items_json = json.dumps(o['items']).replace("'", "''")
        sql_content.append(f"INSERT IGNORE INTO orders (id, items, total, address, date, status) VALUES ('{o['id']}', '{items_json}', {o['total']}, '{address}', '{o['date']}', '{o['status']}');")

    # Cart
    for c in data.get('cart', []):
        desc = c['description'].replace("'", "''")
        expiry = c.get('expiryDate', '')
        sql_content.append(f"INSERT IGNORE INTO cart_items (id, name, vendor, originalPrice, price, qty, pickupTime, image, description, expiryDate) VALUES ('{c['id']}', '{c['name']}', '{c['vendor']}', {c['originalPrice']}, {c['price']}, {c['qty']}, '{c['pickupTime']}', '{c['image']}', '{desc}', '{expiry}');")

    with open(SQL_OUTPUT_PATH, 'w', encoding='utf-8') as f:
        f.write("\n".join(sql_content))
    
    print(f"✅ SQL dump created successfully: {SQL_OUTPUT_PATH}")

if __name__ == "__main__":
    generate_sql()
