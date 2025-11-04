import { useState, useEffect } from 'react';
import { statsApi } from '../services/api';
import { Stats } from '../types';

export default function KPI() {
  const [data, setData] = useState<Stats | null>(null);

  useEffect(() => {
    statsApi.getOverview().then(setData);
  }, []);

  return (
    <div className="grid sm:grid-cols-3 gap-4">
      <div className="card p-4">
        <div className="text-xs text-gray-500">Products</div>
        <div className="text-2xl font-semibold">{data?.productCount ?? '—'}</div>
      </div>
      <div className="card p-4">
        <div className="text-xs text-gray-500">Average Price</div>
        <div className="text-2xl font-semibold">
          {data?.averagePrice ? Number(data.averagePrice).toFixed(2) : '—'}
        </div>
      </div>
      <div className="card p-4">
        <div className="text-xs text-gray-500">Last Updated</div>
        <div className="text-2xl font-semibold">
          {data?.lastUpdatedAt
            ? new Date(data.lastUpdatedAt).toLocaleDateString(undefined, {
                weekday: 'short',
                month: 'short',
                year: 'numeric',
              })
            : '—'}
        </div>
      </div>
    </div>
  );
}

