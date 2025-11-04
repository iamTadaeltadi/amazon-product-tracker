import { Product, PriceHistory } from '../types';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

interface PriceChartProps {
  product: Product | null;
  history: PriceHistory[];
}

export default function PriceChart({ product, history }: PriceChartProps) {
  if (!product) {
    return (
      <div className="md:col-span-3 card p-6">
        <h2 className="text-2xl font-bold mb-6">Price Trend</h2>
        <div className="py-20 text-center">
          <div className="text-gray-400 text-lg mb-2">👈 Select a product to view price trends</div>
          <div className="text-sm text-gray-500">
            Choose a product from the list to see detailed price history
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="md:col-span-3 card p-6">
      <h2 className="text-2xl font-bold mb-6">Price Trend</h2>
      <div className="space-y-6">
        {/* Product Header */}
        <div className="flex gap-6 items-start">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.title}
              className="w-32 h-32 rounded-xl object-cover border-2 border-gray-200 dark:border-gray-700 shadow-lg"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
            />
          ) : (
            <div className="w-32 h-32 rounded-xl border-2 border-gray-300 dark:border-gray-700 bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800 grid place-items-center text-xs text-gray-500 shadow-lg">
              No image
            </div>
          )}
          <div className="flex-1">
            <h3 className="text-lg font-semibold mb-2 line-clamp-2">{product.title}</h3>
            <div className="flex flex-wrap items-center gap-3 mb-3">
              {product.seller && (
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Seller: {product.seller}
                </span>
              )}
              {product.rating != null && (
                <span className="badge text-xs">
                  ⭐ {product.rating}{' '}
                  {product.reviewsCount ? `(${product.reviewsCount.toLocaleString()})` : ''}
                </span>
              )}
              {product.availability && (
                <span className="text-xs text-gray-500">{product.availability}</span>
              )}
            </div>
            <a
              className="inline-flex items-center gap-1 text-sm text-indigo-600 dark:text-indigo-400 hover:underline font-medium"
              href={product.url}
              target="_blank"
              rel="noreferrer"
            >
              Open on Amazon ↗
            </a>
          </div>
        </div>

        {/* Price Stats */}
        {history.length > 0 && (
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-lg p-4 border border-indigo-200 dark:border-indigo-800">
              <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">Current Price</div>
              <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                {history[history.length - 1]?.currency}{' '}
                {Number(history[history.length - 1]?.price).toFixed(2)}
              </div>
            </div>
            <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 border border-green-200 dark:border-green-800">
              <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">Lowest Price</div>
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                {history[0]?.currency}{' '}
                {Math.min(...history.map((h) => Number(h.price))).toFixed(2)}
              </div>
            </div>
            <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4 border border-red-200 dark:border-red-800">
              <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">Highest Price</div>
              <div className="text-2xl font-bold text-red-600 dark:text-red-400">
                {history[0]?.currency}{' '}
                {Math.max(...history.map((h) => Number(h.price))).toFixed(2)}
              </div>
            </div>
          </div>
        )}

        {/* Chart */}
        {history.length < 2 ? (
          <div className="h-96 grid place-items-center border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-900/50">
            <div className="text-center">
              <div className="text-4xl mb-3">📊</div>
              <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Not enough price points yet
              </div>
              <div className="text-xs text-gray-500">
                Add the same product again to track price changes over time
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800/50 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
            <div className="mb-4 flex items-center justify-between">
              <div className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Price History ({history.length} points)
              </div>
              <div className="text-xs text-gray-500">
                {new Date(history[0]?.capturedAt).toLocaleDateString()} -{' '}
                {new Date(history[history.length - 1]?.capturedAt).toLocaleDateString()}
              </div>
            </div>
            <div style={{ width: '100%', height: 400 }}>
              <ResponsiveContainer>
                <LineChart
                  data={history.map((h) => ({
                    x: new Date(h.capturedAt).toLocaleDateString(),
                    y: Number(h.price),
                    date: new Date(h.capturedAt).toLocaleString(),
                  }))}
                  margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#e5e7eb"
                    className="dark:stroke-gray-700"
                  />
                  <XAxis
                    dataKey="x"
                    stroke="#6b7280"
                    className="text-xs"
                    tick={{ fill: '#6b7280' }}
                  />
                  <YAxis
                    stroke="#6b7280"
                    tick={{ fill: '#6b7280' }}
                    tickFormatter={(value) => `$${value.toFixed(2)}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(255, 255, 255, 0.95)',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                    }}
                    formatter={(value: any) => [`$${Number(value).toFixed(2)}`, 'Price']}
                    labelFormatter={(label) => `Date: ${label}`}
                  />
                  <Line
                    type="monotone"
                    dataKey="y"
                    stroke="#6366f1"
                    strokeWidth={3}
                    dot={{ fill: '#6366f1', r: 4 }}
                    activeDot={{ r: 6, fill: '#4f46e5' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

