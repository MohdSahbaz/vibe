import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  try {
    await prisma.$connect();
    console.log('DATABASE CONNECTED SUCCESSFULLY!');
    const users = await prisma.user.findMany();
    console.log(`Users in DB: ${users.length}`);
  } catch (error) {
    console.error('DATABASE CONNECTION FAILED:');
    console.error(error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
