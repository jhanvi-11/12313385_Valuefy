const express = require('express');
const cors = require('cors');
const db = require('./db');
const clientsRouter = require('./routes/clients');
const modelRouter = require('./routes/model');
const rebalanceRouter = require('./routes/rebalance');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/ping', (req, res) => {
  res.json({ message: 'Server is running' });
});

app.get('/api/test-db', (req, res) => {
  const result = db.prepare("SELECT * FROM client_holdings WHERE client_id = 'C001'").all();
  res.json(result);
});

app.use('/api/clients', clientsRouter);
app.use('/api/model-funds', modelRouter);
app.use('/api/rebalance', rebalanceRouter);

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
