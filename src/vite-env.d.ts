/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
  readonly VITE_SERVICE_AREA?: string;
  readonly VITE_WORKING_HOURS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
