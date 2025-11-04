import axios from 'axios';
import * as cheerio from 'cheerio';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

type ScrapeResult = {
  title: string;
  price: number | null;
  currency: string;
  imageUrl?: string | null;
  rating?: number | null;
  reviewsCount?: number | null;
  seller?: string | null;
  availability?: string | null;
  asin?: string | null;
};

export async function upsertProductAndPrice(url: string) {
  const data = await scrapeAmazonProduct(url);
  const updateData: any = {
    title: data.title,
    seller: data.seller ?? undefined,
    rating: data.rating ?? undefined,
    reviewsCount: data.reviewsCount ?? undefined,
    availability: data.availability ?? undefined,
  };
  if (data.imageUrl) updateData.imageUrl = data.imageUrl;

  const createData: any = {
    url,
    asin: data.asin ?? undefined,
    title: data.title,
    seller: data.seller ?? undefined,
    rating: data.rating ?? undefined,
    reviewsCount: data.reviewsCount ?? undefined,
    availability: data.availability ?? undefined,
  };
  if (data.imageUrl) createData.imageUrl = data.imageUrl;

  const product = await prisma.product.upsert({
    where: { url },
    update: updateData,
    create: createData,
  });

  if (data.price != null) {
    await prisma.productPrice.create({
      data: {
        productId: product.id,
        price: data.price,
        currency: data.currency,
      },
    });
  }

  return product;
}

export async function scrapeAmazonProduct(url: string): Promise<ScrapeResult> {
  const res = await axios.get(url, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/118.0.0.0 Safari/537.36',
      'Accept-Language': 'en-US,en;q=0.9',
    },
  });

  const $ = cheerio.load(res.data as string);

  const title = $('#productTitle').text().trim() || $('h1').first().text().trim();

  const imageUrl =
    $('#landingImage').attr('data-old-hires') ||
    $('#landingImage').attr('src') ||
    $('#imgTagWrapperId img').attr('data-old-hires') ||
    $('#imgTagWrapperId img').attr('src') ||
    $('img#imgBlkFront').attr('src') ||
    $('meta[property="og:image"]').attr('content') ||
    $('img[data-a-dynamic-image]')?.attr('src') ||
    null;

  let priceText = '';
  
  const priceSelectors = [
    '#corePrice_feature_div .a-offscreen',
    '#corePriceDisplayBuyBox_feature_div .a-offscreen',
    '#tp_price_block_total_price_ww .a-offscreen',
    '#priceblock_ourprice',
    '#priceblock_dealprice',
    '#priceblock_saleprice',
    '.a-price .a-offscreen',
    '.a-price-whole',
    '.a-price-symbol + .a-price-whole',
    '#price .a-offscreen',
    '.a-price-range',
    '[data-a-color="price"] .a-offscreen',
    '.apexPriceToPay .a-offscreen',
    '#price',
  ];
  
  for (const selector of priceSelectors) {
    const text = $(selector).first().text().trim();
    if (text && (text.includes('$') || text.includes('£') || text.includes('€') || /^\d+/.test(text))) {
      priceText = text;
      break;
    }
  }
  
  if (!priceText) {
    $('script[type="application/ld+json"]').each((_i, el) => {
      try {
        const json = JSON.parse($(el).html() || '{}');
        if (json.offers?.price) {
          priceText = String(json.offers.price);
          if (json.offers.priceCurrency) {
            priceText = `${json.offers.priceCurrency}${priceText}`;
          }
        }
      } catch {}
    });
  }
  
  if (!priceText) {
    priceText = $('meta[property="product:price:amount"]').attr('content') || '';
    const currency = $('meta[property="product:price:currency"]').attr('content') || 'USD';
    if (priceText) {
      priceText = `${currency}${priceText}`;
    }
  }
  
  if (!priceText) {
    const dataPrice = $('[data-asin-price]').attr('data-asin-price') || 
                     $('[data-price]').attr('data-price') ||
                     $('[data-a-price]').attr('data-a-price');
    if (dataPrice) {
      priceText = dataPrice;
    }
  }

  const { amount, currency } = parsePrice(priceText);

  const ratingText = $('#averageCustomerReviews .a-icon-alt').text().trim() || $('.a-icon-star span').first().text().trim();
  const ratingMatch = ratingText.match(/([0-9]+\.?[0-9]*)/);
  const rating = ratingMatch ? Number(ratingMatch[1]) : null;

  const reviewsText = $('#acrCustomerReviewText').text().trim();
  const reviewsMatch = reviewsText.replace(/[,\s]/g, '').match(/(\d+)/);
  const reviewsCount = reviewsMatch ? Number(reviewsMatch[1]) : null;

  const availability = $('#availability span').text().trim() || null;

  let asin: string | null = null;
  $('#detailBullets_feature_div li').each((_i, el) => {
    const t = $(el).text();
    if (t.toLowerCase().includes('asin')) {
      const m = t.match(/([A-Z0-9]{10})/);
      if (m) asin = m[1];
    }
  });

  const seller = $('#sellerProfileTriggerId').text().trim() || $('#bylineInfo').text().trim() || null;

  return {
    title: title || 'Unknown Product',
    price: amount,
    currency,
    imageUrl,
    rating,
    reviewsCount,
    seller,
    availability,
    asin,
  };
}

function parsePrice(text: string | undefined) {
  const t = (text || '').trim();
  if (!t) return { amount: null as number | null, currency: 'USD' };
  
  if (/see|add|cart|unavailable|out of stock/i.test(t)) {
    return { amount: null as number | null, currency: 'USD' };
  }
  
  let currency = 'USD';
  if (t.includes('£') || t.toLowerCase().includes('gbp')) currency = 'GBP';
  else if (t.includes('€') || t.toLowerCase().includes('eur')) currency = 'EUR';
  else if (t.includes('$') || t.toLowerCase().includes('usd')) currency = 'USD';
  else if (t.toLowerCase().includes('cad')) currency = 'CAD';
  else if (t.toLowerCase().includes('aud')) currency = 'AUD';
  
  let cleaned = t.replace(/[^\d.,]/g, '');
  
  if (cleaned.includes(',') && cleaned.split(',')[1]?.length === 2) {
    cleaned = cleaned.replace(',', '.');
  }
  
  cleaned = cleaned.replace(/,/g, '');
  
  const amount = cleaned ? Number(cleaned) : null;
  
  if (amount !== null && (amount < 0.01 || amount > 1000000)) {
    return { amount: null as number | null, currency };
  }
  
  return { amount, currency };
}

export async function discoverProductUrls(categoryUrl: string, limit: number): Promise<string[]> {
  const res = await getWithRetry(categoryUrl);
  const $ = cheerio.load(res.data as string);
  const links = new Set<string>();
  $('a[href*="/dp/"]').each((_i, el) => {
    const href = $(el).attr('href') || '';
    const m = href.match(/\/dp\/([A-Z0-9]{10})/);
    if (m) {
      links.add(`https://www.amazon.com/dp/${m[1]}`);
    }
  });
  return Array.from(links).slice(0, Math.max(1, limit));
}

async function getWithRetry(url: string, attempts = 3) {
  let lastErr: any;
  for (let i = 0; i < attempts; i++) {
    try {
      return await axios.get(url, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/118.0.0.0 Safari/537.36',
          'Accept-Language': 'en-US,en;q=0.9',
        },
        timeout: 10000,
      });
    } catch (e: any) {
      lastErr = e;
      await new Promise((r) => setTimeout(r, 500 * (i + 1)));
    }
  }
  throw lastErr;
}


