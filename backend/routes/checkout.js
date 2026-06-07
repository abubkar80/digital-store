const express = require('express');
const router = express.Router();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const PRODUCTS = {
  'web3-starter-guide': {
    name: 'Web3 Starter Guide',
    description: 'The complete beginner guide to Web3, DeFi, and blockchain.',
    price: 999,
    downloadUrl: 'https://drive.google.com/uc?export=download&id=1x4euzCdjX2dXM8gzWlEb0v5Nd1hPTUMN',
  },
  'ai-prompt-pack': {
    name: 'AI Prompt Pack (50 prompts)',
    description: '50 battle-tested prompts for productivity, writing, and research.',
    price: 499,
    downloadUrl: 'https://drive.google.com/uc?export=download&id=180uasLxJBH_WmaL-B75AMwJzNLGelvjr',
  },
  'blockchain-explainer': {
    name: 'Blockchain Explainer Deck',
    description: 'A 30-slide deck for teaching blockchain to non-technical audiences.',
    price: 1499,
    downloadUrl: 'https://drive.google.com/uc?export=download&id=1Dijpr85RsFvX1wzNK3kZNYTWrYPleVGj',
  },
};

router.get('/products', (req, res) => {
  const products = Object.entries(PRODUCTS).map(([id, p]) => ({
    id, name: p.name, description: p.description, price: p.price,
  }));
  res.json(products);
});

router.post('/create-checkout', async (req, res) => {
  const { productId, customerEmail } = req.body;
  const product = PRODUCTS[productId];
  if (!product) return res.status(400).json({ error: 'Product not found' });

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      customer_email: customerEmail,
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: { name: product.name, description: product.description },
          unit_amount: product.price,
        },
        quantity: 1,
      }],
      mode: 'payment',
      success_url: `${process.env.FRONTEND_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/`,
      metadata: { productId, downloadUrl: product.downloadUrl, productName: product.name },
    });
    res.json({ url: session.url });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create checkout session' });
  }
});

module.exports = router;
