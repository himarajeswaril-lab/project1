const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'db.json');
const data = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

const now = new Date();

data.products = data.products.map(product => {
    // Randomly add 3 or 4 days
    const daysToAdd = Math.floor(Math.random() * 2) + 3;
    const expiryDate = new Date(now);
    expiryDate.setDate(expiryDate.getDate() + daysToAdd);

    // Format as ISO string or readable string
    return {
        ...product,
        expiryDate: expiryDate.toISOString()
    };
});

if (!data.cart) {
    data.cart = [];
}

fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
console.log('Updated db.json with expiry dates and cart');
