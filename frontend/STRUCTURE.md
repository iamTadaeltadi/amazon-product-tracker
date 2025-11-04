# Frontend Structure

## New Modular Architecture

The frontend has been restructured into a clean, maintainable, and scalable architecture.

### 📁 Directory Structure

```
frontend/src/
├── components/          # Reusable UI components
│   ├── Header.tsx
│   ├── ProductForm.tsx
│   ├── ProductList.tsx
│   ├── ProductCard.tsx
│   ├── PriceChart.tsx
│   ├── KPI.tsx
│   ├── CategoryButtons.tsx
│   └── ToastContainer.tsx
├── contexts/            # React Context providers
│   └── ToastContext.tsx
├── hooks/               # Custom React hooks
│   ├── index.ts
│   ├── useCooldown.ts
│   └── useProducts.ts
├── services/            # API service layer
│   └── api.ts
├── types/               # TypeScript type definitions
│   └── index.ts
├── utils/               # Utility functions
│   ├── constants.ts
│   └── date.ts
├── App.tsx              # Main application component
├── main.tsx             # Entry point
└── styles.css           # Global styles
```

### 🎯 Key Improvements

1. **Separation of Concerns**: Each component has a single responsibility
2. **Reusability**: Components are modular and can be easily reused
3. **Type Safety**: All types are centralized in `types/` directory
4. **API Abstraction**: All API calls are in `services/api.ts`
5. **Custom Hooks**: Business logic is extracted into reusable hooks
6. **Context API**: Toast notifications use React Context for global state
7. **Constants**: Configuration values are centralized

### 📦 Component Breakdown

#### **Components**
- `Header.tsx` - App header with discover button
- `ProductForm.tsx` - Form to add new products
- `ProductList.tsx` - List/grid view of products with search
- `ProductCard.tsx` - Individual product card component
- `PriceChart.tsx` - Price trend visualization
- `KPI.tsx` - Key performance indicators
- `CategoryButtons.tsx` - Category discovery buttons
- `ToastContainer.tsx` - Toast notification display

#### **Hooks**
- `useProducts.ts` - Manages product data and loading
- `useCooldown.ts` - Handles cooldown timers for rate limiting

#### **Services**
- `api.ts` - Centralized API client with typed methods

#### **Contexts**
- `ToastContext.tsx` - Global toast notification state

#### **Utils**
- `constants.ts` - App-wide constants (categories, cooldowns, etc.)
- `date.ts` - Date formatting utilities

### 🚀 Benefits

1. **Maintainability**: Easy to find and update code
2. **Testability**: Each component can be tested independently
3. **Scalability**: Easy to add new features
4. **Readability**: Clear structure and naming
5. **Professional**: Industry-standard architecture

### 📝 Usage Example

```tsx
// Before (470 lines in one file)
// Everything in App.tsx

// After (modular)
import { useProducts } from './hooks';
import Header from './components/Header';
import ProductForm from './components/ProductForm';
```

