import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  await prisma.organization.upsert({
    where: { id: 'default-org' },
    update: {},
    create: {
      id: 'default-org',
      name: 'Vultrix Main Operations',
    },
  });
  console.log('Seed: Organización por defecto creada.');
}
main();
