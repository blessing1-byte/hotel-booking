import { Webhook } from 'svix';
import prisma from '../configs/prisma.js';
import { upsertFromClerk } from '../middleware/auth.js';

// Webhook payloads use snake_case; map to the SDK's camelCase shape.
const fromWebhook = (d) => ({
  id: d.id,
  firstName: d.first_name,
  lastName: d.last_name,
  username: d.username,
  imageUrl: d.image_url,
  primaryEmailAddressId: d.primary_email_address_id,
  emailAddresses: (d.email_addresses || []).map((e) => ({
    id: e.id,
    emailAddress: e.email_address,
  })),
  publicMetadata: d.public_metadata || {},
});

// Mounted with express.raw() so the signature is checked against the exact bytes Clerk sent.
const clerkWebHook = async (req, res) => {
  try {
    const whook = new Webhook(process.env.CLERK_WEBHOOK_SECRET);
    const payload = req.body.toString('utf8');
    const { data, type } = whook.verify(payload, {
      'svix-id': req.headers['svix-id'],
      'svix-timestamp': req.headers['svix-timestamp'],
      'svix-signature': req.headers['svix-signature'],
    });

    switch (type) {
      case 'user.created':
      case 'user.updated':
        await upsertFromClerk(fromWebhook(data));
        break;
      case 'user.deleted':
        await prisma.user.deleteMany({ where: { id: data.id } });
        break;
      default:
        break;
    }
    res.json({ success: true, message: 'Webhook received' });
  } catch (error) {
    console.log('Webhook error:', error.message);
    res.status(400).json({ success: false, message: error.message });
  }
};

export default clerkWebHook;
