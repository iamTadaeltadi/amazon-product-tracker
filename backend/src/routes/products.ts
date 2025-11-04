import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { upsertProductAndPrice, discoverProductUrls } from '../services/products';
import { z } from 'zod';

const router = Router();
const prisma = new PrismaClient();

router.get('/', async (_req, res) => {
  const products = await prisma.product.findMany({
    include: {
      priceHistory: {
        orderBy: { capturedAt: 'desc' },
        take: 1,
      },
    },
    orderBy: { updatedAt: 'desc' },
  });
  res.json(products);
});

router.post('/', async (req, res) => {
  const Schema = z.object({ url: z.string().url().optional(), asin: z.string().min(6).max(20).optional() }).refine((d) => d.url || d.asin, { message: 'Provide url or asin' });
  const parsed = Schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid body' });
  const { url, asin } = parsed.data;
  try {
    const productUrl = url ?? `https://www.amazon.com/dp/${asin}`;
    const result = await upsertProductAndPrice(productUrl);
    res.status(201).json(result);
  } catch (e: any) {
    res.status(500).json({ error: e?.message ?? 'Failed to add product' });
  }
});

router.post('/discover', async (req, res) => {
  const Schema = z.object({
    categoryUrl: z.string().url().optional(),
    categoryUrls: z.array(z.string().url()).optional(),
    limitPerSource: z.number().int().min(1).max(20).optional(),
    maxTotal: z.number().int().min(1).max(100).optional(),
  });
  const parsed = Schema.safeParse(req.body ?? {});
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid body' });

  const DEFAULT_SOURCES = [
    'https://www.amazon.com/Best-Sellers/zgbs',
    'https://www.amazon.com/Best-Sellers/Electronics/zgbs/electronics',
    'https://www.amazon.com/Best-Sellers/Beauty/zgbs/beauty',
    'https://www.amazon.com/s?k=usb+c+cable',
    'https://www.amazon.com/s?k=phone+mount',
  ];

  const { categoryUrl, categoryUrls, limitPerSource, maxTotal } = parsed.data;
  const sources = categoryUrls?.length ? categoryUrls : categoryUrl ? [categoryUrl] : DEFAULT_SOURCES;
  const per = Number(limitPerSource) || 3;
  const totalCap = Number(maxTotal) || per * sources.length;

  try {
    const discovered: string[] = [];
    const warnings: string[] = [];
    for (const src of sources) {
      try {
        const urls = await discoverProductUrls(src, per);
        for (const u of urls) {
          if (discovered.length < totalCap) discovered.push(u);
        }
      } catch (e: any) {
        warnings.push(`source failed: ${src} -> ${e?.message || 'error'}`);
      }
      if (discovered.length >= totalCap) break;
    }

    const results: any[] = [];
    for (const u of discovered) {
      try {
        const p = await upsertProductAndPrice(u);
        results.push({ url: u, ok: true, id: p.id });
      } catch (err: any) {
        results.push({ url: u, ok: false, error: err?.message });
      }
      await new Promise((r) => setTimeout(r, 400));
    }
    if (results.length === 0) {
      return res.status(502).json({ error: 'No sources succeeded', warnings });
    }
    res.json({ count: results.length, results, warnings });
  } catch (e: any) {
    res.status(500).json({ error: e?.message ?? 'Failed to discover' });
  }
});

router.get('/:id/history', async (req, res) => {
  const { id } = req.params;
  const history = await prisma.productPrice.findMany({
    where: { productId: id },
    orderBy: { capturedAt: 'asc' },
  });
  res.json(history);
});

router.get('/:id', async (req, res) => {
  const { id } = req.params;
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      priceHistory: { orderBy: { capturedAt: 'desc' }, take: 1 },
    },
  });
  if (!product) return res.status(404).json({ error: 'Not found' });
  res.json(product);
});

export default router;


