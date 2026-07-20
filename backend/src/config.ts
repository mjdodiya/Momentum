import { z } from 'zod';

const environmentSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().max(65535).default(4000),
  CORS_ORIGINS: z.string().default(''),
  GOOGLE_CLIENT_ID: z.string().min(1, 'GOOGLE_CLIENT_ID is required'),
  GOOGLE_CLIENT_SECRET: z.string().min(1, 'GOOGLE_CLIENT_SECRET is required'),
  GOOGLE_REDIRECT_URI: z.string().url('GOOGLE_REDIRECT_URI must be a URL'),
  GEMINI_API_KEY: z.string().min(1, 'GEMINI_API_KEY is required'),
  FIREBASE_PROJECT_ID: z.string().optional(),
  TOKEN_ENCRYPTION_KEY: z.string().optional(),
  TOKEN_STORE: z.enum(['memory', 'firestore']).optional(),
});

const environment = environmentSchema.parse(process.env);
const tokenStore =
  environment.TOKEN_STORE ??
  (environment.NODE_ENV === 'production' ? 'firestore' : 'memory');

if (environment.NODE_ENV === 'production' && !environment.FIREBASE_PROJECT_ID) {
  throw new Error('FIREBASE_PROJECT_ID is required in production');
}

if (tokenStore === 'firestore') {
  if (!environment.TOKEN_ENCRYPTION_KEY) {
    throw new Error('TOKEN_ENCRYPTION_KEY is required when using Firestore');
  }

  const key = Buffer.from(environment.TOKEN_ENCRYPTION_KEY, 'base64');
  if (key.length !== 32) {
    throw new Error('TOKEN_ENCRYPTION_KEY must be a base64-encoded 32-byte key');
  }
}

export const config = {
  nodeEnv: environment.NODE_ENV,
  isProduction: environment.NODE_ENV === 'production',
  port: environment.PORT,
  corsOrigins: environment.CORS_ORIGINS.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  google: {
    clientId: environment.GOOGLE_CLIENT_ID,
    clientSecret: environment.GOOGLE_CLIENT_SECRET,
    redirectUri: environment.GOOGLE_REDIRECT_URI,
  },
  geminiApiKey: environment.GEMINI_API_KEY,
  firebaseProjectId: environment.FIREBASE_PROJECT_ID,
  tokenStore,
  tokenEncryptionKey: environment.TOKEN_ENCRYPTION_KEY,
} as const;
