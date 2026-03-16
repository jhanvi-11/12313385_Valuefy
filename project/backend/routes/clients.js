const express = require('express');
const db = require('../db');

const router = express.Router();

router.get('/', (req, res) => {
  const result = db.prepare('SELECT * FROM clients').all();
  res.json(result);
});

router.get('/:clientId/holdings', (req, res) => {
  const { clientId } = req.params;
  const result = db.prepare('SELECT * FROM client_holdings WHERE client_id = ?').all(clientId);
  res.json(result);
});

module.exports = router;
