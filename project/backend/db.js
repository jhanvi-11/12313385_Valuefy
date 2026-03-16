const Database = require('better-sqlite3');
const db = new Database('./model_portfolio.db');

console.log('Database connected');

module.exports = db;
