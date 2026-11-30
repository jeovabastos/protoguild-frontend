import { createClient } from '@supabase/supabase-js';

// Aqui vai a chave ANON (pública). A service_role fica só no backend.
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);
