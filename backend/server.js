require('dotenv').config();
const express = require('express');
const cors = require('cors');
const checkoutRoutes = require('./routes/checkout');
const webhookRoutes = require('./routes/webhook');

const app = express();

// Webhook MUST use raw body — before json middleware
app.use('/webhook', express.raw({ type: 'application/json' }), webhookRoutes);

app.use(cors({ origin: process.env.FRONTEND_URL }));
app.use(express.json());
app.use('/api', checkoutRoutes);
app.get('/health', (_, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
