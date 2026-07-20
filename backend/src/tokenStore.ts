import crypto from 'node:crypto';

import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { z } from 'zod';

import { config } from './config';

export interface GoogleTokens {
  accessToken: string;
  refreshToken: string;
}

interface TokenStore {
  get(userId: string): Promise<GoogleTokens | null>;
  save(userId: string, tokens: GoogleTokens): Promise<void>;
}

const encryptedTokenSchema = z.object({
  ciphertext: z.string(),
  iv: z.string(),
  tag: z.string(),
  version: z.literal(1),
});

function getEncryptionKey() {
  if (!config.tokenEncryptionKey) {
    throw new Error('TOKEN_ENCRYPTION_KEY is not configured');
  }

  return Buffer.from(config.tokenEncryptionKey, 'base64');
}

function encrypt(tokens: GoogleTokens) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', getEncryptionKey(), iv);
  const ciphertext = Buffer.concat([
    cipher.update(JSON.stringify(tokens), 'utf8'),
    cipher.final(),
  ]);

  return {
    ciphertext: ciphertext.toString('base64'),
    iv: iv.toString('base64'),
    tag: cipher.getAuthTag().toString('base64'),
    version: 1 as const,
  };
}

function decrypt(value: unknown): GoogleTokens {
  const encrypted = encryptedTokenSchema.parse(value);
  const decipher = crypto.createDecipheriv(
    'aes-256-gcm',
    getEncryptionKey(),
    Buffer.from(encrypted.iv, 'base64'),
  );
  decipher.setAuthTag(Buffer.from(encrypted.tag, 'base64'));
  const plaintext = Buffer.concat([
    decipher.update(Buffer.from(encrypted.ciphertext, 'base64')),
    decipher.final(),
  ]).toString('utf8');

  return z
    .object({
      accessToken: z.string().min(1),
      refreshToken: z.string().min(1),
    })
    .parse(JSON.parse(plaintext));
}

class InMemoryTokenStore implements TokenStore {
  private readonly tokens = new Map<string, GoogleTokens>();

  async get(userId: string) {
    return this.tokens.get(userId) ?? null;
  }

  async save(userId: string, tokens: GoogleTokens) {
    this.tokens.set(userId, tokens);
  }
}

class FirestoreTokenStore implements TokenStore {
  private get collection() {
    return getFirestore().collection('googleOAuthTokens');
  }

  async get(userId: string) {
    const snapshot = await this.collection.doc(userId).get();
    if (!snapshot.exists) return null;

    return decrypt(snapshot.data()?.encryptedTokens);
  }

  async save(userId: string, tokens: GoogleTokens) {
    await this.collection.doc(userId).set(
      {
        encryptedTokens: encrypt(tokens),
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );
  }
}

export const tokenStore: TokenStore =
  config.tokenStore === 'firestore'
    ? new FirestoreTokenStore()
    : new InMemoryTokenStore();
