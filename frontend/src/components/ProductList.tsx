import { useState } from 'react';
import { Product } from '../types';
import ProductCard from './ProductCard';

interface ProductListProps {
  products: Product[];
  loading: boolean;
  selectedId: string | null;
  view: 'list' | 'grid';
  onSelect: (id: string) => void;
}

export default function ProductList({
  products,
  loading,
  selectedId,
  view,
  onSelect,
}: ProductListProps) {
  const [search, setSearch] = useState('');

  const filteredProducts = products.filter((p) =>
    p.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="md:col-span-2 card p-4">
      <h2 className="text-lg font-semibold mb-3">Products</h2>
      <div className="mb-3">
        <input
          className="input"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <div
        className={
          view === 'list'
            ? 'divide-y divide-gray-200 dark:divide-gray-800'
            : 'grid grid-cols-2 gap-3'
        }
      >
        {loading && <div className="py-8 text-center">Loading...</div>}
        {!loading && products.length === 0 && (
          <div className="py-8 text-center">No products yet.</div>
        )}
        {filteredProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            isSelected={selectedId === product.id}
            view={view}
            onClick={() => onSelect(product.id)}
          />
        ))}
      </div>
    </div>
  );
}

