import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { PrismaClient } from '@prisma/client';
import productsRouter from './routes/products';
import statsRouter from './routes/stats';
import { startScheduler } from './pipeline/scheduler';
import { errorHandler } from './middlewares/error';
import { createLimiter } from './middlewares/rateLimit';

const app = express();
const prisma = new PrismaClient();

app.use(helmet());
app.use(cors({ origin: '*'}));
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));
app.use('/api/', createLimiter());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/products', productsRouter);
app.use('/api/stats', statsRouter);

app.use(errorHandler);

const port = process.env.PORT ? Number(process.env.PORT) : 4000;
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Backend listening on http://localhost:${port}`);
});

// optional: start scheduled job if enabled
if (process.env.ENABLE_SCHEDULER === 'true') {
  startScheduler(prisma);
}


