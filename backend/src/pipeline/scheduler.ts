import cron from 'node-cron';
import { PrismaClient } from '@prisma/client';
import { upsertProductAndPrice } from '../services/products';

export function startScheduler(prisma: PrismaClient) {
  const schedule = process.env.CRON_SCHEDULE || '0 * * * *'; // hourly
  cron.schedule(schedule, async () => {
    const products = await prisma.product.findMany({ select: { id: true, url: true } });
    for (const p of products) {
      try {
        await upsertProductAndPrice(p.url);
      } catch (e) {
        console.error('Failed to update', p.url, e);
      }
    }
  });
}


