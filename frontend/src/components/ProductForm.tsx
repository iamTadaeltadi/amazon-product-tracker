import { useState, FormEvent } from 'react';
import { useCooldown } from '../hooks';
import { useToastContext } from '../contexts/ToastContext';
import { productApi } from '../services/api';
import { COOLDOWN_TIMES } from '../utils/constants';

interface ProductFormProps {
  loading: boolean;
  onProductAdded: () => Promise<void>;
}

export default function ProductForm({ loading, onProductAdded }: ProductFormProps) {
  const [url, setUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { showToast } = useToastContext();
  const { setCooldown, isOnCooldown, getCooldownRemaining } = useCooldown();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!url) return;

    if (isOnCooldown('add')) {
      showToast(`Please wait ${getCooldownRemaining('add')}s before adding again`, 'info');
      return;
    }

    setIsSubmitting(true);
    try {
      await productApi.create(url);
      setUrl('');
      await onProductAdded();
      showToast('Product added successfully!', 'success');
      setCooldown('add', COOLDOWN_TIMES.add);
    } catch (e: any) {
      const errorMsg = e?.response?.data?.error || 'Failed to add product';
      if (e?.response?.status === 429) {
        showToast('Rate limited. Please wait 30 seconds before trying again.', 'error');
        setCooldown('add', COOLDOWN_TIMES.rateLimited);
      } else {
        showToast(errorMsg, 'error');
        setCooldown('add', COOLDOWN_TIMES.error);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const isDisabled = loading || isSubmitting || isOnCooldown('add');

  return (
    <section className="card p-4">
      <form onSubmit={handleSubmit} className="flex gap-3">
        <input
          className="input"
          placeholder="Paste Amazon product URL (https://www.amazon.com/dp/...)"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          disabled={isDisabled}
        />
        <button
          className="btn disabled:opacity-50 disabled:cursor-not-allowed"
          type="submit"
          disabled={isDisabled}
        >
          {isOnCooldown('add')
            ? `Add (${getCooldownRemaining('add')}s)`
            : isSubmitting
            ? 'Adding...'
            : 'Add'}
        </button>
      </form>
    </section>
  );
}

