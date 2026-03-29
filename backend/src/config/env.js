import 'dotenv/config';
import { z } from 'zod';


const envSchema = z.object({
  // Server
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(5000),

  // Database
  DATABASE_URL: z.string().url(),

  // Redis
  REDIS_URL: z.string().url().optional(),

  // JWT
  ACCESS_TOKEN_SECRET: z.string().min(32),
  REFRESH_TOKEN_SECRET: z.string().min(32),
  ACCESS_TOKEN_EXPIRY: z.string().default('15m'),
  REFRESH_TOKEN_EXPIRY: z.string().default('7d'),

  // Email
  EMAIL_SERVICE: z.string().default('gmail'),
  EMAIL_USER: z.string().email(),
  EMAIL_PASSWORD: z.string(),
  EMAIL_FROM: z.string().default('noreply@servio.com'),

  // Frontend
  FRONTEND_URL: z.string().url().default('http://localhost:3000'),

  // Paystack
  PAYSTACK_SECRET_KEY: z.string().min(1).optional(),
  PAYSTACK_PUBLIC_KEY: z.string().min(1).optional(),
  PAYSTACK_WEBHOOK_SECRET: z.string().min(1).optional(),
  MINIMUM_WITHDRAWAL_AMOUNT: z.coerce.number().default(5000),
  FUNDS_HOLD_HOURS: z.coerce.number().default(24),
  WEBHOOK_URL: z.string().url().optional(),

  // OTP
  OTP_EXPIRY_MINUTES: z.coerce.number().default(10),
});

const env = envSchema.parse(process.env);

export default env;
