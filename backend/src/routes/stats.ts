import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

router.get('/overview', async (_req, res) => {
  const [productCount, latestPrice, avgPrice] = await Promise.all([
    prisma.product.count(),
    prisma.productPrice.findFirst({ orderBy: { capturedAt: 'desc' } }),
    prisma.productPrice.aggregate({ _avg: { price: true } }),
  ]);

  res.json({
    productCount,
    lastUpdatedAt: latestPrice?.capturedAt ?? null,
    averagePrice: avgPrice._avg.price ?? null,
  });
});

export default router;


