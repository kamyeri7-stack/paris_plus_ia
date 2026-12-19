const express = require('express');
const cors = require('cors');
const path = require('path');
const matchesHandler = require('./api/matches');
const verifyPaymentHandler = require('./api/verify-payment');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname)));

app.get('/api/matches', matchesHandler);
app.post('/api/verify-payment', verifyPaymentHandler);

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Paris+IA serveur actif sur http://localhost:${PORT}`);
});
