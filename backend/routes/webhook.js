const express = require('express');
const router = express.Router();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const { Resend } = require('resend');

const resend = new Resend(process.env.RESEND_API_KEY);

router.post('/', async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const { downloadUrl, productName } = session.metadata;
    const customerEmail = session.customer_email;

    await resend.emails.send({
      from: 'Your Store <store@yourdomain.com>',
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
  }

  res.json({ received: true });
});

module.exports = router;
