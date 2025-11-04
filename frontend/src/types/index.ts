export type Product = {
  id: string;
  url: string;
  title: string;
  imageUrl?: string | null;
  seller?: string | null;
  rating?: number | null;
  reviewsCount?: number | null;
  availability?: string | null;
  updatedAt: string;
  priceHistory: { price: string; currency: string; capturedAt: string }[];
};

export type Toast = {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
};

export type PriceHistory = {
  price: string;
  currency: string;
  capturedAt: string;
};

export type Stats = {
  productCount: number;
  lastUpdatedAt: string | null;
  averagePrice: string | null;
};

export type Category = {
  name: string;
  urls: string[];
};

