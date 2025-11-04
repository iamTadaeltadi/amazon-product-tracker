import { useState } from 'react';
import { useProducts } from './hooks';
import { ToastProvider, useToastContext } from './contexts/ToastContext';
import Header from './components/Header';
import ProductForm from './components/ProductForm';
import KPI from './components/KPI';
import CategoryButtons from './components/CategoryButtons';
import ProductList from './components/ProductList';
import PriceChart from './components/PriceChart';
import ToastContainer from './components/ToastContainer';

function AppContent() {
  const [view, setView] = useState<'list' | 'grid'>('list');
  const { products, loading, selectedId, selected, history, setSelectedId, loadProducts } =
    useProducts();
  const { toasts } = useToastContext();

  return (
    <div className="min-h-screen">
      <Header loading={loading} onDiscover={loadProducts} />

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        <ProductForm loading={loading} onProductAdded={loadProducts} />

        <KPI />

        <CategoryButtons
          loading={loading}
          view={view}
          onViewChange={setView}
          onCategoryDiscover={loadProducts}
        />

        <section className="grid md:grid-cols-5 gap-6">
          <ProductList
            products={products}
            loading={loading}
            selectedId={selectedId}
            view={view}
            onSelect={setSelectedId}
          />

          <PriceChart product={selected} history={history} />
        </section>
      </main>

      <ToastContainer toasts={toasts} />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  );
}
