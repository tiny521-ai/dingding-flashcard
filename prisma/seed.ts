import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const adminEmail = 'admin@dingding.fun';
  const adminPassword = 'GSmCUy+7PPFdUNgK';

  const existing = await prisma.teacher.findUnique({ where: { email: adminEmail } });

  if (existing) {
    await prisma.teacher.update({
      where: { email: adminEmail },
      data: {
        password: bcrypt.hashSync(adminPassword, 10),
        role: 'admin',
      },
    });
    console.log('Admin account updated.');
  } else {
    await prisma.teacher.create({
      data: {
        email: adminEmail,
        password: bcrypt.hashSync(adminPassword, 10),
        name: '超级管理员',
        role: 'admin',
      },
    });
    console.log('Admin account created.');
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
