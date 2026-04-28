const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const prisma = new PrismaClient();

async function main() {
  try {
    await prisma.$connect();
    fs.writeFileSync('db_status.json', JSON.stringify({ status: 'ok' }));
  } catch (error) {
    fs.writeFileSync('db_status.json', JSON.stringify({ status: 'error', message: error.message, stack: error.stack }));
  } finally {
    process.exit(0);
  }
}
main();
