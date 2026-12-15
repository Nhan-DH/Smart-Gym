import { z } from 'zod';

const envSchema = z.object({
  VITE_API_BASE_URL: z.string().min(1).default('/api/v1'),
  VITE_ENABLE_MSW: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => v === 'true'),
  VITE_DEFAULT_TIMEZONE: z.string().min(1).default('Asia/Ho_Chi_Minh'),
  VITE_DEFAULT_LOCALE: z.enum(['vi-VN', 'en-US']).default('vi-VN'),
  VITE_DEFAULT_BRANCH_ID: z.string().min(1).default('brn_001'),
});

export type AppEnv = z.infer<typeof envSchema>;

function parseEnv(): AppEnv {
  const raw: Record<string, unknown> = {
    VITE_API_BASE_URL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
    VITE_ENABLE_MSW: import.meta.env.VITE_ENABLE_MSW,
    VITE_DEFAULT_TIMEZONE: import.meta.env.VITE_DEFAULT_TIMEZONE || 'Asia/Ho_Chi_Minh',
    VITE_DEFAULT_LOCALE: import.meta.env.VITE_DEFAULT_LOCALE || 'vi-VN',
    VITE_DEFAULT_BRANCH_ID: import.meta.env.VITE_DEFAULT_BRANCH_ID || 'brn_001',
  };

  return envSchema.parse(raw);
}

export const appEnv: AppEnv = parseEnv();
export const DEFAULT_TIMEZONE = appEnv.VITE_DEFAULT_TIMEZONE;
export const DEFAULT_LOCALE = appEnv.VITE_DEFAULT_LOCALE;
