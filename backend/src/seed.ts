import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const samples = [
    'https://www.amazon.com/dp/B0B1VQJZ7R',
    'https://www.amazon.com/dp/B0C1V5N8ZQ',
  ];
  for (const url of samples) {
    try {
      await prisma.product.upsert({
        where: { url },
        update: { title: 'Sample Product' },
        create: {
          url,
          title: 'Sample Product',
          seller: 'Unknown',
        },
      });
    } catch {
      // ignore
    }
  }
  // eslint-disable-next-line no-console
  console.log('Seed completed');
}

main().finally(async () => {
  await prisma.$disconnect();
});


