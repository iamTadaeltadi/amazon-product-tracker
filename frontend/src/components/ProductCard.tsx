import { Product } from '../types';
import { formatDayMonthYear } from '../utils/date';

interface ProductCardProps {
  product: Product;
  isSelected: boolean;
  view: 'list' | 'grid';
  onClick: () => void;
}

export default function ProductCard({ product, isSelected, view, onClick }: ProductCardProps) {
  const baseClasses = `rounded transition transform hover:-translate-y-0.5 hover:shadow ${
    isSelected
      ? 'bg-indigo-50/60 dark:bg-indigo-900/30'
      : 'hover:bg-gray-50/60 dark:hover:bg-gray-700/50'
  }`;

  if (view === 'list') {
    return (
      <button
        className={`w-full text-left py-3 px-2 ${baseClasses}`}
        onClick={onClick}
      >
        <div className="flex gap-3 items-start">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt=""
              className="w-12 h-12 rounded object-cover border border-gray-300 dark:border-gray-700 bg-gray-200"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
            />
          ) : (
            <div className="w-12 h-12 rounded border border-gray-300 dark:border-gray-700 bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800 grid place-items-center text-xs text-gray-500">
              No img
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="font-medium line-clamp-1">{product.title}</div>
            <div className="text-xs text-gray-500 line-clamp-1">{product.seller || 'Unknown'}</div>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              {product.rating != null && (
                <span className="badge">⭐ {product.rating}</span>
              )}
              {product.priceHistory?.[0] && (
                <span className="badge">
                  {product.priceHistory[0].currency} {Number(product.priceHistory[0].price).toFixed(2)}
                </span>
              )}
              <span className="badge">{formatDayMonthYear(product.updatedAt)}</span>
            </div>
          </div>
        </div>
      </button>
    );
  }

  return (
    <button className={`text-left p-3 ${baseClasses}`} onClick={onClick}>
      {product.imageUrl ? (
        <img
          src={product.imageUrl}
          alt=""
          className="w-full h-28 rounded object-cover border border-gray-300 dark:border-gray-700 bg-gray-200 mb-2"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />
      ) : (
        <div className="w-full h-28 rounded border border-gray-300 dark:border-gray-700 bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800 grid place-items-center text-xs text-gray-500 mb-2">
          No img
        </div>
      )}
      <div className="font-medium line-clamp-2 mb-1">{product.title}</div>
      <div className="text-xs text-gray-500 line-clamp-1 mb-2">{product.seller || 'Unknown'}</div>
      <div className="flex flex-wrap items-center gap-2">
        {product.rating != null && <span className="badge">⭐ {product.rating}</span>}
        {product.priceHistory?.[0] && (
          <span className="badge">
            {product.priceHistory[0].currency} {Number(product.priceHistory[0].price).toFixed(2)}
          </span>
        )}
        <span className="badge">{formatDayMonthYear(product.updatedAt)}</span>
      </div>
    </button>
  );
}

