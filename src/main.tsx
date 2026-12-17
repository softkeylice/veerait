import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import './index.css';
import App from './App';
import { updateSupabaseConfigStatus } from './lib/supabase';

async function init() {
  try {
    const res = await fetch('/api/config/supabase-client');
    if (res.ok) {
      const data = await res.json();
      if (data.supabaseUrl && data.supabaseAnonKey) {
        (window as any).__SUPABASE_URL = data.supabaseUrl;
        (window as any).__SUPABASE_ANON_KEY = data.supabaseAnonKey;
        console.log('[MAIN] Loaded dynamic Supabase config from server:', data.supabaseUrl);
        updateSupabaseConfigStatus();
      }
    }
  } catch (err) {
    console.warn('[MAIN] Error fetching dynamic Supabase config:', err);
  }

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

init();

