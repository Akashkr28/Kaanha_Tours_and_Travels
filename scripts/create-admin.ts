/**
 * Create the billing admin login, or reset its password.
 *
 *   ADMIN_USERNAME=admin ADMIN_PASSWORD='a long password' npm run billing:create-admin
 *
 * Set the two variables in your shell or .env for this one command; there is no need to
 * keep ADMIN_PASSWORD in .env afterwards (the database only stores a bcrypt hash).
 */
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

async function main() {
  const username = process.env.ADMIN_USERNAME?.trim();
  const password = process.env.ADMIN_PASSWORD ?? '';
  if (!username) throw new Error('Set ADMIN_USERNAME');
  if (password.length < 10) throw new Error('ADMIN_PASSWORD must be at least 10 characters');

  const prisma = new PrismaClient();
  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const existing = await prisma.user.findUnique({ where: { username } });
    if (existing) {
      await prisma.user.update({ where: { username }, data: { passwordHash } });
      console.log(`Password updated for "${username}".`);
    } else {
      await prisma.user.create({ data: { username, passwordHash, name: 'Admin' } });
      console.log(`Created admin user "${username}".`);
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
