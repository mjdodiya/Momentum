import dotenv from 'dotenv';

dotenv.config();

import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { DateTime } from 'luxon';
import { z } from 'zod';

import { requireAuth, type AuthenticatedRequest } from './auth';
import { config } from './config';
import { ApiError, errorHandler } from './errors';
import { optimizeDaySchedule } from './services/geminiService';
import {
  getCalendarEventsForDay,
  getOAuth2Client,
  getRecentGmailTasks,
  writeTasksToCalendar,
} from './services/googleServices';
import { tokenStore } from './tokenStore';

const prioritySchema = z.enum(['HIGH', 'MEDIUM', 'LOW']);
const timeZoneSchema = z
  .string()
  .min(1)
  .refine(
    (timeZone) => DateTime.now().setZone(timeZone).isValid,
    'A valid IANA time zone is required',
  );

const taskSchema = z.object({
  title: z.string().trim().min(1).max(180),
  description: z.string().trim().max(2000).optional(),
  startTime: z.string().datetime({ offset: true }),
  endTime: z.string().datetime({ offset: true }),
  priority: prioritySchema,
  source: z.enum(['MANUAL', 'GMAIL', 'CALENDAR_FIXED']),
});

const generateScheduleSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD for date'),
  timeZone: timeZoneSchema,
  manualTasks: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(180),
        estDurationMinutes: z.number().int().min(5).max(480),
        importance: prioritySchema,
      }),
    )
    .max(25)
    .default([]),
  preferences: z
    .object({
      startWorkingHour: z.number().int().min(0).max(23),
      endWorkingHour: z.number().int().min(1).max(24),
      preferBreakEveryMinutes: z.number().int().min(30).max(240),
      lunchTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    })
    .optional(),
});

const syncScheduleSchema = z.object({
  timeZone: timeZoneSchema,
  tasks: z.array(taskSchema).min(1).max(100),
});

function validateTasks<T extends z.infer<typeof taskSchema>[]>(tasks: T) {
  for (const task of tasks) {
    const start = DateTime.fromISO(task.startTime);
    const end = DateTime.fromISO(task.endTime);

    if (!start.isValid || !end.isValid || end.toMillis() <= start.toMillis()) {
      throw new ApiError(
        422,
        'INVALID_SCHEDULE',
        'Each task must end after it starts.',
      );
    }
  }

  return tasks;
}

function asyncHandler(
  handler: (req: Request, res: Response, next: NextFunction) => Promise<unknown>,
) {
  return (req: Request, res: Response, next: NextFunction) => {
    void handler(req, res, next).catch(next);
  };
}

const app = express();

app.disable('x-powered-by');
if (config.isProduction) app.set('trust proxy', 1);

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(
  cors({
    origin(origin, callback) {
      // Native clients do not send an Origin header. Browser callers must be allowlisted.
      if (!origin || config.corsOrigins.includes(origin)) return callback(null, true);
      return callback(new ApiError(403, 'ORIGIN_NOT_ALLOWED', 'Origin is not allowed.'));
    },
  }),
);
app.use(express.json({ limit: '100kb' }));

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'momentum-backend',
    version: '1.0.0',
    time: new Date().toISOString(),
  });
});

app.use(
  '/api',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'Too many requests. Please try again later.' },
  }),
);

app.post(
  '/api/auth/google-exchange',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { serverAuthCode } = z
      .object({ serverAuthCode: z.string().trim().min(1).max(4096) })
      .parse(req.body);
    const userId = (req as AuthenticatedRequest).user.uid;

    const oauth2Client = getOAuth2Client();
    const { tokens } = await oauth2Client.getToken(serverAuthCode);
    const existingTokens = await tokenStore.get(userId);
    const refreshToken = tokens.refresh_token ?? existingTokens?.refreshToken;

    if (!tokens.access_token || !refreshToken) {
      throw new ApiError(
        422,
        'GOOGLE_TOKEN_EXCHANGE_FAILED',
        'Google did not return the required account permissions. Reconnect your account and try again.',
      );
    }

    await tokenStore.save(userId, {
      accessToken: tokens.access_token,
      refreshToken,
    });

    return res.status(201).json({ success: true });
  }),
);

app.post(
  '/api/schedule/generate',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { date, timeZone, manualTasks, preferences } = generateScheduleSchema.parse(
      req.body,
    );
    const userId = (req as AuthenticatedRequest).user.uid;
    const tokens = await tokenStore.get(userId);

    if (!tokens) {
      throw new ApiError(
        409,
        'GOOGLE_NOT_CONNECTED',
        'Connect Google before generating a plan.',
      );
    }

    const [calendarEvents, gmailTasks] = await Promise.all([
      getCalendarEventsForDay(
        tokens.accessToken,
        tokens.refreshToken,
        date,
        timeZone,
      ),
      getRecentGmailTasks(tokens.accessToken, tokens.refreshToken),
    ]);

    const planner = await optimizeDaySchedule(
      date,
      manualTasks,
      calendarEvents,
      gmailTasks,
      preferences ?? {
        startWorkingHour: 9,
        endWorkingHour: 17,
        preferBreakEveryMinutes: 90,
        lunchTime: '12:30',
      },
    );

    const response = z
      .object({
        daySummary: z.string().trim().min(1).max(1500),
        tasks: z.array(taskSchema).max(100),
      })
      .parse(planner);

    validateTasks(response.tasks);
    return res.json(response);
  }),
);

app.post(
  '/api/schedule/sync',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { tasks, timeZone } = syncScheduleSchema.parse(req.body);
    validateTasks(tasks);

    const userId = (req as AuthenticatedRequest).user.uid;
    const tokens = await tokenStore.get(userId);
    if (!tokens) {
      throw new ApiError(409, 'GOOGLE_NOT_CONNECTED', 'Connect Google before syncing.');
    }

    await writeTasksToCalendar(
      tokens.accessToken,
      tokens.refreshToken,
      tasks,
      userId,
      timeZone,
    );

    return res.json({ success: true });
  }),
);

app.use(errorHandler);

const server = app.listen(config.port, () => {
  console.log(`Momentum backend listening on port ${config.port}`);
});

function shutdown(signal: string) {
  console.log(`${signal} received; closing server.`);
  server.close((error) => {
    if (error) {
      console.error('Failed to close HTTP server', error);
      process.exitCode = 1;
    }
    process.exit();
  });
}

process.once('SIGTERM', () => shutdown('SIGTERM'));
process.once('SIGINT', () => shutdown('SIGINT'));
