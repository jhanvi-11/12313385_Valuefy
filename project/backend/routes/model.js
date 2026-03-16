const express = require('express');
const db = require('../db');

const router = express.Router();

router.get('/', (req, res) => {
  const result = db.prepare('SELECT * FROM model_funds ORDER BY fund_id').all();
  res.json(result);
});

router.put('/', (req, res) => {
  const allocations = req.body;

  const sum = allocations.reduce((acc, item) => acc + item.allocation_pct, 0);
  if (sum !== 100) {
    return res.status(400).json({ error: 'Allocations must sum to 100' });
  }

  allocations.forEach((item) => {
    db.prepare('UPDATE model_funds SET allocation_pct = ? WHERE fund_id = ?').run(
      item.allocation_pct,
      item.fund_id
    );
  });

  res.json({ success: true });
});

module.exports = router;
