import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;
const DB_FILE = path.join(__dirname, '../db.json');

app.use(cors());
app.use(bodyParser.json());

// Helper to read DB
const readDB = () => {
    try {
        const data = fs.readFileSync(DB_FILE, 'utf-8');
        return JSON.parse(data);
    } catch (error) {
        console.error("Error reading DB:", error);
        return { users: [], products: [], orders: [], cart: [] };
    }
};

// Helper to write DB
const writeDB = (data) => {
    try {
        fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
    } catch (error) {
        console.error("Error writing DB:", error);
    }
};

// --- AUTH ---
app.post('/login', (req, res) => {
    const { email, password } = req.body;
    const db = readDB();
    const user = db.users.find(u => u.email === email && u.password === password);

    if (user) {
        res.json({ success: true, user: { id: user.id, name: user.name, email: user.email } });
    } else {
        res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
});

app.post('/signup', (req, res) => {
    const { name, email, password } = req.body;
    const db = readDB();

    if (db.users.some(u => u.email === email)) {
        return res.status(400).json({ success: false, message: 'User already exists' });
    }

    const newUser = {
        id: Date.now().toString(),
        name,
        email,
        password
    };
    db.users.push(newUser);
    writeDB(db);
    res.status(201).json({ success: true, user: { id: newUser.id, name, email } });
});

// --- PRODUCTS ---
app.get('/products', (req, res) => {
    const db = readDB();
    res.json(db.products);
});

app.get('/products/:id', (req, res) => {
    const db = readDB();
    const product = db.products.find(p => p.id === req.params.id);
    if (product) {
        res.json(product);
    } else {
        res.status(404).json({ message: 'Product not found' });
    }
});

app.post('/products', (req, res) => {
    const db = readDB();
    const newProduct = { ...req.body, id: Date.now().toString() };
    db.products.push(newProduct);
    writeDB(db);
    res.status(201).json(newProduct);
});

// --- ORDERS ---
app.get('/orders', (req, res) => {
    const db = readDB();
    res.json(db.orders);
});

app.post('/orders', (req, res) => {
    const db = readDB();
    const newOrder = {
        ...req.body,
        id: Math.random().toString(36).substr(2, 9),
        date: new Date().toISOString(),
        status: 'Pending'
    };
    db.orders.push(newOrder);

    // Clear cart after order
    db.cart = [];

    writeDB(db);
    res.status(201).json(newOrder);
});

// --- CART ---
app.get('/cart', (req, res) => {
    const db = readDB();
    res.json(db.cart || []);
});

app.post('/cart', (req, res) => {
    const db = readDB();
    const item = req.body;

    if (!db.cart) db.cart = [];

    const existingIndex = db.cart.findIndex(i => i.id === item.id);
    if (existingIndex > -1) {
        db.cart[existingIndex].qty += (item.qty || 1);
    } else {
        db.cart.push({ ...item, qty: item.qty || 1 });
    }

    writeDB(db);
    res.json(db.cart);
});

app.delete('/cart/:id', (req, res) => {
    const db = readDB();
    db.cart = (db.cart || []).filter(item => item.id.toString() !== req.params.id.toString());
    writeDB(db);
    res.json({ success: true });
});

app.patch('/cart/:id', (req, res) => {
    const db = readDB();
    const updates = req.body;
    const index = (db.cart || []).findIndex(item => item.id.toString() === req.params.id.toString());
    if (index > -1) {
        db.cart[index] = { ...db.cart[index], ...updates };
        writeDB(db);
        res.json(db.cart[index]);
    } else {
        res.status(404).json({ message: 'Item not found in cart' });
    }
});

// Start Server
app.listen(PORT, () => {
    console.log(`🚀 Backend server running at http://localhost:${PORT}`);
    console.log(`📁 Database file: ${DB_FILE}`);
});
