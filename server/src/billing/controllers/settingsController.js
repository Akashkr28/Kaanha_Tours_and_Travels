import { prisma } from '../config/db.js';
import { isValidUpiId } from '../services/payments/upiQr.js';

export async function getSettings(req, res, next) {
  try {
    let profile = await prisma.businessProfile.findFirst();
    if (!profile) {
      profile = await prisma.businessProfile.create({ data: {} });
    }
    res.json(profile);
  } catch (err) {
    next(err);
  }
}

export async function updateSettings(req, res, next) {
  try {
    const { name, contactNo, email, address, panNo, aadharNo, gstin } = req.body;
    // Optional UPI ID for the "scan to pay" QR on car rent bills
    const upiId = String(req.body.upiId ?? '').trim();
    if (upiId && !isValidUpiId(upiId)) {
      return res.status(400).json({ error: 'That UPI ID doesn\'t look right. It should look like name@bank.' });
    }
    const data = { name, contactNo, email, address, panNo, aadharNo, gstin, upiId: upiId || null };

    let profile = await prisma.businessProfile.findFirst();
    if (!profile) {
      profile = await prisma.businessProfile.create({ data });
    } else {
      profile = await prisma.businessProfile.update({ where: { id: profile.id }, data });
    }
    res.json(profile);
  } catch (err) {
    next(err);
  }
}
