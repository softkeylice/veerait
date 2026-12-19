import {StrictMode, Component, ErrorInfo, ReactNode} from 'react';
import {createRoot} from 'react-dom/client';
import './index.css';
import App from './App';
import { updateSupabaseConfigStatus } from './lib/supabase';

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
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const res = await fetch('/api/config/supabase-client', { signal: controller.signal });
    clearTimeout(timer);
    if (res.ok) {
      const data = await res.json();
      if (data.supabaseUrl && data.supabaseAnonKey) {
        (window as any).__SUPABASE_URL = data.supabaseUrl;
        (window as any).__SUPABASE_ANON_KEY = data.supabaseAnonKey;
        updateSupabaseConfigStatus();
      }
    }
  } catch (err) {
    console.warn('[MAIN] Supabase dynamic config skipped or timed out, continuing with local data:', err);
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
