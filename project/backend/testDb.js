const db = require('./db');

console.log('--- CLIENTS ---');
console.log(db.prepare('SELECT * FROM clients').all());

console.log('--- MODEL FUNDS ---');
console.log(db.prepare('SELECT * FROM model_funds').all());

console.log('--- CLIENT HOLDINGS ---');
console.log(db.prepare("SELECT * FROM client_holdings WHERE client_id = 'C001'").all());

console.log('--- REBALANCE SESSIONS ---');
console.log(db.prepare('SELECT * FROM rebalance_sessions').all());

console.log('--- REBALANCE ITEMS ---');
console.log(db.prepare('SELECT * FROM rebalance_items').all());
