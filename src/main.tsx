import {StrictMode, Component, ErrorInfo, ReactNode} from 'react';
import {createRoot} from 'react-dom/client';
import './index.css';
import App from './App';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class RootErrorBoundary extends Component<{children: ReactNode}, ErrorBoundaryState> {
  declare props: Readonly<{children: ReactNode}>;
  state: ErrorBoundaryState = { hasError: false, errorMessage: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, errorMessage: error?.message || 'Unexpected rendering error' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ROOT ERROR BOUNDARY]', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 font-sans text-slate-900">
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-3xl p-8 shadow-xl text-center space-y-4">
            <h2 className="text-xl font-extrabold text-slate-950">Veera Computers</h2>
            <p className="text-sm text-slate-600">Storefront refresh required. Click below to clear stale cache and reload.</p>
            <button
              onClick={() => {
                try {
                  localStorage.removeItem('supabase_products');
                  localStorage.removeItem('supabase_categories');
                  localStorage.removeItem('supabase_banners');
                  localStorage.removeItem('supabase_coupons');
                } catch {}
                window.location.reload();
              }}
              className="px-6 py-3 bg-[#0B1220] hover:bg-blue-700 text-white font-bold rounded-xl text-xs cursor-pointer transition-colors"
            >
              Refresh Storefront
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

async function init() {
  // One-time cleanup of legacy Supabase browser caches (keeps user/admin login tokens intact)
  try {
    if (localStorage.getItem('veerait_cleared_supabase_v1') !== '1') {
      [
        'supabase_orders',
        'supabase_license_keys',
        'supabase_license_history',
        'supabase_b2b_resellers',
        'supabase_b2b_transactions',
        'supabase_whatsapp_alerts',
        'supabase_simulated_notify_logs',
        'supabase_coupons',
        'supabase_products',
        'supabase_categories',
        'supabase_banners',
      ].forEach((k) => localStorage.removeItem(k));
      localStorage.setItem('veerait_cleared_supabase_v1', '1');
    }
  } catch {
    // Ignore storage errors in restricted contexts
  }

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <RootErrorBoundary>
        <App />
      </RootErrorBoundary>
    </StrictMode>,
  );
}

init();
