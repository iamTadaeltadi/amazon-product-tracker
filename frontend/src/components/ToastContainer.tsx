import { Toast } from '../types';

interface ToastContainerProps {
  toasts: Toast[];
}

export default function ToastContainer({ toasts }: ToastContainerProps) {
  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`min-w-[300px] p-4 rounded-lg shadow-lg backdrop-blur border animate-slide-in ${
            toast.type === 'success'
              ? 'bg-green-500/90 text-white border-green-400'
              : toast.type === 'error'
              ? 'bg-red-500/90 text-white border-red-400'
              : 'bg-blue-500/90 text-white border-blue-400'
          }`}
        >
          <div className="flex items-center gap-2">
            <span className="font-medium">{toast.message}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

