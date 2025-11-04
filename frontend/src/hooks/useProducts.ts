import { useState, useEffect, useCallback } from 'react';
import { Product, PriceHistory } from '../types';
import { productApi } from '../services/api';

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [history, setHistory] = useState<PriceHistory[]>([]);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await productApi.getAll();
      setProducts(data);
      if (!selectedId && data.length > 0) {
        setSelectedId(data[0].id);
      }
    } finally {
      setLoading(false);
    }
  }, [selectedId]);

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    async function loadHistory() {
      if (!selectedId) {
        setHistory([]);
        return;
      }
      try {
        const data = await productApi.getHistory(selectedId);
        setHistory(data);
      } catch {
        setHistory([]);
      }
    }
    loadHistory();
  }, [selectedId]);

  const selected = products.find((p) => p.id === selectedId) ?? null;

  return {
    products,
    loading,
    selectedId,
    selected,
    history,
    setSelectedId,
    loadProducts,
  };
}

