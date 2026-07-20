import { getApps, initializeApp } from 'firebase-admin/app';
import { getAuth, type DecodedIdToken } from 'firebase-admin/auth';
import type { NextFunction, Request, Response } from 'express';

import { config } from './config';
import { ApiError } from './errors';

export interface AuthenticatedRequest extends Request {
  user: DecodedIdToken;
}

function getFirebaseAuth() {
  const app =
    getApps()[0] ??
    initializeApp(
      config.firebaseProjectId ? { projectId: config.firebaseProjectId } : undefined,
    );

  return getAuth(app);
}

export async function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  const authorization = req.header('authorization');
  const match = authorization?.match(/^Bearer\s+(.+)$/i);

  if (!match) {
    return next(new ApiError(401, 'AUTH_REQUIRED', 'A bearer token is required.'));
  }

  try {
    (req as AuthenticatedRequest).user = await getFirebaseAuth().verifyIdToken(
      match[1],
      true,
    );
    return next();
  } catch (error) {
    console.warn('Rejected Firebase token', error);
    return next(new ApiError(401, 'INVALID_TOKEN', 'Your session has expired. Sign in again.'));
  }
}
