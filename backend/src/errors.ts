import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';

import { config } from './config';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    return res.status(400).json({
      error: 'Invalid request',
      code: 'INVALID_REQUEST',
      details: error.flatten(),
    });
  }

  if (error instanceof ApiError) {
    return res.status(error.status).json({
      error: error.message,
      code: error.code,
    });
  }

  console.error('Unhandled request error', error);
  return res.status(500).json({
    error: 'Something went wrong. Please try again.',
    code: 'INTERNAL_ERROR',
    ...(config.isProduction
      ? {}
      : { details: error instanceof Error ? error.message : String(error) }),
  });
};
