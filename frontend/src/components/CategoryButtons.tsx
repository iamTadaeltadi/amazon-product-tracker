import { useState } from 'react';
import { useCooldown } from '../hooks';
import { useToastContext } from '../contexts/ToastContext';
import { productApi } from '../services/api';
import { CATEGORIES, COOLDOWN_TIMES } from '../utils/constants';

interface CategoryButtonsProps {
  loading: boolean;
  view: 'list' | 'grid';
  onViewChange: (view: 'list' | 'grid') => void;
  onCategoryDiscover: () => Promise<void>;
}

export default function CategoryButtons({
  loading,
  view,
  onViewChange,
  onCategoryDiscover,
}: CategoryButtonsProps) {
  const { showToast } = useToastContext();
  const { setCooldown, isOnCooldown, getCooldownRemaining } = useCooldown();

  const handleCategoryClick = async (category: { name: string; urls: string[] }) => {
    const cooldownKey = `category-${category.name}`;

    if (isOnCooldown(cooldownKey)) {
      showToast(`Please wait ${getCooldownRemaining(cooldownKey)}s`, 'info');
      return;
    }

    try {
      await productApi.discover({
        categoryUrls: category.urls,
        limitPerSource: 2,
        maxTotal: 4,
      });
      await onCategoryDiscover();
      showToast(`${category.name} products added!`, 'success');
      setCooldown(cooldownKey, COOLDOWN_TIMES.category);
    } catch (e: any) {
      const errorMsg = e?.response?.data?.error || 'Discovery failed';
      if (e?.response?.status === 429) {
        showToast('Rate limited. Please wait 60 seconds.', 'error');
        setCooldown(cooldownKey, COOLDOWN_TIMES.rateLimited);
      } else {
        showToast(errorMsg, 'error');
        setCooldown(cooldownKey, COOLDOWN_TIMES.error);
      }
    }
  };

  return (
    <section className="card p-4">
      <div className="flex flex-wrap gap-2 items-center justify-between mb-3">
        <h2 className="text-lg font-semibold">Quick niches</h2>
        <div className="flex gap-2">
          <button
            className={`badge ${view === 'list' ? 'ring-1 ring-indigo-400' : ''}`}
            onClick={() => onViewChange('list')}
          >
            List
          </button>
          <button
            className={`badge ${view === 'grid' ? 'ring-1 ring-indigo-400' : ''}`}
            onClick={() => onViewChange('grid')}
          >
            Grid
          </button>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((category) => {
          const cooldownKey = `category-${category.name}`;
          const isDisabled = loading || isOnCooldown(cooldownKey);

          return (
            <button
              key={category.name}
              className={`badge hover:brightness-110 transition ${
                isDisabled ? 'opacity-50 cursor-not-allowed' : ''
              }`}
              disabled={isDisabled}
              onClick={() => handleCategoryClick(category)}
            >
              {isOnCooldown(cooldownKey)
                ? `${category.name} (${getCooldownRemaining(cooldownKey)}s)`
                : category.name}
            </button>
          );
        })}
      </div>
    </section>
  );
}

