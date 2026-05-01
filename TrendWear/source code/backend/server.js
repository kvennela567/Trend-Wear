const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

const dataPath = path.join(__dirname, 'data', 'products.json');
const usersPath = path.join(__dirname, 'data', 'users.json');
const ordersPath = path.join(__dirname, 'data', 'orders.json');

// Helpers
const readData = (p) => JSON.parse(fs.readFileSync(p, 'utf-8'));
const writeData = (p, data) => fs.writeFileSync(p, JSON.stringify(data, null, 2));

// --- PRODUCTS ---
app.get('/products', (req, res) => {
    try { res.json(readData(dataPath)); } 
    catch (e) { res.status(500).json({ error: "Failed to read products" }); }
});

app.post('/products', (req, res) => {
    try {
        const products = readData(dataPath);
        const newProduct = { id: Date.now(), ...req.body };
        products.push(newProduct);
        writeData(dataPath, products);
        res.status(201).json(newProduct);
    } catch (e) { res.status(500).json({ error: "Failed to add product" }); }
});

app.put('/products/:id', (req, res) => {
    try {
        const products = readData(dataPath);
        const index = products.findIndex(p => p.id === parseInt(req.params.id));
        if (index === -1) return res.status(404).json({ error: "Product not found" });

        products[index] = { ...products[index], ...req.body, id: products[index].id };
        writeData(dataPath, products);
        res.json(products[index]);
    } catch (e) { res.status(500).json({ error: "Failed to update product" }); }
});

app.delete('/products/:id', (req, res) => {
    try {
        let products = readData(dataPath);
        const filtered = products.filter(p => p.id !== parseInt(req.params.id));
        if (products.length === filtered.length) return res.status(404).json({ error: "Product not found" });
        writeData(dataPath, filtered);
        res.json({ message: "Product deleted" });
    } catch (e) { res.status(500).json({ error: "Failed to delete" }); }
});

// --- AUTHENTICATION ---
app.post('/register', (req, res) => {
    try {
        const { name, email, password } = req.body;
        const users = readData(usersPath);
        if (users.find(u => u.email === email)) {
            return res.status(400).json({ success: false, message: "Email already registered" });
        }
        const newUser = { id: Date.now(), name, email, password, role: 'customer' };
        users.push(newUser);
        writeData(usersPath, users);
        res.status(201).json({ success: true, user: { role: 'customer', email, name } });
    } catch(err) {
        res.status(500).json({ success: false, message: "Server error during registration" });
    }
});

app.post('/login', (req, res) => {
    try {
        const { email, password } = req.body;
        // Hardcoded admin
        if (email === 'vennela@gmail.com' && password === 'vennela18@') {
            return res.json({ success: true, message: "Admin Logged in", user: { role: 'admin', email } });
        }
        const users = readData(usersPath);
        const user = users.find(u => u.email === email && u.password === password);
        if (user) {
            return res.json({ success: true, message: "Logged in", user: { role: 'customer', email: user.email, name: user.name } });
        }
        res.status(401).json({ success: false, message: "Invalid credentials" });
    } catch(err) {
        res.status(500).json({ success: false, message: "Server error" });
    }
});

// --- ORDERS ---
app.post('/orders', (req, res) => {
    try {
        const { customerInfo, items, total, email } = req.body;
        const orders = readData(ordersPath);
        const newOrder = {
            id: Date.now(),
            date: new Date().toISOString(),
            email,
            customerInfo,
            items,
            total,
            status: "Processing COD"
        };
        orders.unshift(newOrder); // Put newest at start
        writeData(ordersPath, orders);
        res.status(201).json({ success: true, orderId: newOrder.id });
    } catch(err) {
        res.status(500).json({ success: false, message: "Failed to place order" });
    }
});

app.get('/orders', (req, res) => {
    try {
        res.json(readData(ordersPath));
    } catch(err) {
        res.status(500).json({ error: "Failed to read orders" });
    }
});

app.listen(PORT, () => {
    console.log(`Backend server is running on http://localhost:${PORT}`);
});
