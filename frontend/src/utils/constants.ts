import { Category } from '../types';

export const CATEGORIES: Category[] = [
  { name: 'Best Sellers', urls: ['https://www.amazon.com/Best-Sellers/zgbs'] },
  { name: 'Electronics', urls: ['https://www.amazon.com/s?k=electronics'] },
  { name: 'Beauty', urls: ['https://www.amazon.com/s?k=beauty+products'] },
  { name: 'Home', urls: ['https://www.amazon.com/s?k=home+essentials'] },
  { name: 'Search: phone mount', urls: ['https://www.amazon.com/s?k=phone+mount'] },
  { name: 'Search: usb-c cable', urls: ['https://www.amazon.com/s?k=usb+c+cable'] },
];

export const DEFAULT_DISCOVER_CONFIG = {
  categoryUrls: [
    'https://www.amazon.com/Best-Sellers/zgbs',
    'https://www.amazon.com/Best-Sellers/Electronics/zgbs/electronics',
  ],
  limitPerSource: 2,
  maxTotal: 4,
};

export const COOLDOWN_TIMES = {
  add: 3,
  discover: 10,
  category: 10,
  rateLimited: 60,
  error: 5,
};

