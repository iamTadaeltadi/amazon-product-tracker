import axios from 'axios';
import { Product, PriceHistory, Stats } from '../types';

const api = axios.create({
  baseURL: '/api',
});

export const productApi = {
  getAll: async (): Promise<Product[]> => {
    const res = await api.get('/products');
    return res.data;
  },

  getById: async (id: string): Promise<Product> => {
    const res = await api.get(`/products/${id}`);
    return res.data;
  },

  getHistory: async (id: string): Promise<PriceHistory[]> => {
    const res = await api.get(`/products/${id}/history`);
    return res.data;
  },

  create: async (url: string): Promise<Product> => {
    const res = await api.post('/products', { url });
    return res.data;
  },

  discover: async (config: {
    categoryUrl?: string;
    categoryUrls?: string[];
    limitPerSource?: number;
    maxTotal?: number;
  }): Promise<{ count: number; results: any[]; warnings: string[] }> => {
    const res = await api.post('/products/discover', config);
    return res.data;
  },
};

export const statsApi = {
  getOverview: async (): Promise<Stats> => {
    const res = await api.get('/stats/overview');
    return res.data;
  },
};

export default api;

