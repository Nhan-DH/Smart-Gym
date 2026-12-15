/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_ENABLE_MSW?: 'true' | 'false';
  readonly VITE_DEFAULT_TIMEZONE?: string;
  readonly VITE_DEFAULT_LOCALE?: 'vi-VN' | 'en-US';
  readonly VITE_DEFAULT_BRANCH_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
