require('dotenv').config();
const express = require('express');
const cors = require('cors');
const checkoutRoutes = require('./routes/checkout');
const webhookRoutes = require('./routes/webhook');
const paystackRoutes = require('./routes/paystack');

const app = express();

app.use('/webhook', express.raw({ type: 'application/json' }), webhookRoutes);
app.use('/api/paystack/webhook', express.raw({ type: 'application/json' }));

app.use(cors({ origin: process.env.FRONTEND_URL }));
app.use(express.json());

app.use('/api', checkoutRoutes);
app.use('/api/paystack', paystackRoutes);

app.get('/health', (_, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
