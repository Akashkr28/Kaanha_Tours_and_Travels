import { prisma } from '../config/db.js';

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
    const data = { name, contactNo, email, address, panNo, aadharNo, gstin };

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
