import { useCooldown } from '../hooks';
import { useToastContext } from '../contexts/ToastContext';
import { productApi } from '../services/api';
import { DEFAULT_DISCOVER_CONFIG, COOLDOWN_TIMES } from '../utils/constants';

interface HeaderProps {
  loading: boolean;
  onDiscover: () => Promise<void>;
}

export default function Header({ loading, onDiscover }: HeaderProps) {
  const { showToast } = useToastContext();
  const { setCooldown, isOnCooldown, getCooldownRemaining } = useCooldown();

  const handleDiscover = async () => {
    if (isOnCooldown('discover')) {
      showToast(`Please wait ${getCooldownRemaining('discover')}s before discovering again`, 'info');
      return;
    }

    try {
      await productApi.discover(DEFAULT_DISCOVER_CONFIG);
      await onDiscover();
      showToast('Products discovered successfully!', 'success');
      setCooldown('discover', COOLDOWN_TIMES.discover);
    } catch (e: any) {
      const errorMsg = e?.response?.data?.error || 'Discovery failed';
      if (e?.response?.status === 429) {
        showToast('Rate limited. Please wait 60 seconds before trying again.', 'error');
        setCooldown('discover', COOLDOWN_TIMES.rateLimited);
      } else {
        showToast(errorMsg, 'error');
        setCooldown('discover', COOLDOWN_TIMES.error);
      }
    }
  };

  return (
    <header className="sticky top-0 z-10 bg-white/70 dark:bg-gray-900/70 backdrop-blur border-b border-gray-200 dark:border-gray-800">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold">Amazon Product Dashboard</h1>
        <button
          className="btn disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={loading || isOnCooldown('discover')}
          onClick={handleDiscover}
        >
          {isOnCooldown('discover')
            ? `Discover (${getCooldownRemaining('discover')}s)`
            : 'Discover latest'}
        </button>
      </div>
    </header>
  );
}

