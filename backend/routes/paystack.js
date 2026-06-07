const express = require('express');
const router = express.Router();
const https = require('https');
const { Resend } = require('resend');

const resend = new Resend(process.env.RESEND_API_KEY);

const PRODUCTS = {
  'web3-starter-guide': {
    name: 'Web3 Starter Guide',
    description: 'The complete beginner guide to Web3, DeFi, and blockchain.',
    price: 7500, // in kobo (₦75.00)
    downloadUrl: 'https://drive.google.com/uc?export=download&id=1x4euzCdjX2dXM8gzWlEb0v5Nd1hPTUMN',
  },
  'ai-prompt-pack': {
    name: 'AI Prompt Pack (50 prompts)',
    description: '50 battle-tested prompts for productivity, writing, and research.',
    price: 3500, // ₦35.00
    downloadUrl: 'https://drive.google.com/uc?export=download&id=180uasLxJBH_WmaL-B75AMwJzNLGelvjr',
  },
  'blockchain-explainer': {
    name: 'Blockchain Explainer Deck',
    description: 'A 30-slide deck for teaching blockchain to non-technical audiences.',
    price: 12000, // ₦120.00
    downloadUrl: 'https://drive.google.com/uc?export=download&id=1Dijpr85RsFvX1wzNK3kZNYTWrYPleVGj',
  },
};

// POST /api/paystack/initialize — start a Paystack payment
router.post('/initialize', async (req, res) => {
  const { productId, customerEmail } = req.body;
  const product = PRODUCTS[productId];
  if (!product) return res.status(400).json({ error: 'Product not found' });

  const params = JSON.stringify({
    email: customerEmail,
    amount: product.price,
    currency: 'NGN',
    metadata: {
      productId,
      productName: product.name,
      downloadUrl: product.downloadUrl,
    },
    callback_url: `${process.env.FRONTEND_URL}/success?provider=paystack`,
  });

  const options = {
    hostname: 'api.paystack.co',
    port: 443,
    path: '/transaction/initialize',
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      'Content-Type': 'application/json',
    },
  };

  const paystackReq = https.request(options, (paystackRes) => {
    let data = '';
    paystackRes.on('data', (chunk) => { data += chunk; });
    paystackRes.on('end', () => {
      const response = JSON.parse(data);
      if (response.status) {
        res.json({ url: response.data.authorization_url });
      } else {
        res.status(500).json({ error: 'Failed to initialize payment' });
      }
    });
  });

  paystackReq.on('error', (err) => {
    console.error(err);
    res.status(500).json({ error: 'Payment initialization failed' });
  });

  paystackReq.write(params);
  paystackReq.end();
});

// POST /api/paystack/webhook — Paystack sends payment events here
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const crypto = require('crypto');
  const hash = crypto
    .createHmac('sha512', process.env.PAYSTACK_SECRET_KEY)
    .update(req.body)
    .digest('hex');

  if (hash !== req.headers['x-paystack-signature']) {
    return res.status(400).send('Invalid signature');
  }

  const event = JSON.parse(req.body);

  if (event.event === 'charge.success') {
    const { email, metadata } = event.data.customer
      ? { email: event.data.customer.email, metadata: event.data.metadata }
      : {};

    const customerEmail = event.data.customer?.email;
    const { productName, downloadUrl } = event.data.metadata || {};

    if (customerEmail && downloadUrl) {
      try {
        const result = await resend.emails.send({
          from: 'Your Store <onboarding@resend.dev>',
          to: customerEmail,
          subject: `Your download is ready: ${productName}`,
          html: `
            <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:32px">
              <h2 style="color:#1a1a1a">Thanks for your purchase!</h2>
              <p style="color:#444">Your copy of <strong>${productName}</strong> is ready.</p>
              <a href="${downloadUrl}"
                 style="display:inline-block;margin:24px 0;padding:12px 28px;background:#5b47d8;color:#fff;border-radius:8px;text-decoration:none;font-weight:600">
                Download now
              </a>
              <p style="color:#888;font-size:13px">Reply to this email if you have any questions.</p>
            </div>
          `,
        });
        console.log('Paystack email sent:', JSON.stringify(result));
      } catch (err) {
        console.error('Email error:', err);
      }
    }
  }

  res.sendStatus(200);
});

// GET /api/paystack/verify/:reference — verify payment on frontend redirect
router.get('/verify/:reference', async (req, res) => {
  const options = {
    hostname: 'api.paystack.co',
    port: 443,
    path: `/transaction/verify/${req.params.reference}`,
    method: 'GET',
    headers: {
      Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
    },
  };

  const paystackReq = https.request(options, (paystackRes) => {
    let data = '';
    paystackRes.on('data', (chunk) => { data += chunk; });
    paystackRes.on('end', () => {
      const response = JSON.parse(data);
      res.json(response);
    });
  });

  paystackReq.on('error', (err) => res.status(500).json({ error: err.message }));
  paystackReq.end();
});

module.exports = router;
