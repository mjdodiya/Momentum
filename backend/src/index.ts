import dotenv from 'dotenv';
dotenv.config();

import cors from 'cors';
import express from 'express';
import { optimizeDaySchedule } from './services/geminiService';
import {
  getCalendarEventsForDay,
  getOAuth2Client,
  getRecentGmailTasks,
  writeTasksToCalendar,
} from './services/googleServices';

const app = express();
app.use(cors());
app.use(express.json());

// In-memory token storage (In a production environment, write these to Firebase Firestore or PostgreSQL tied to a userId)
const userTokensDB: Record<
  string,
  { accessToken: string; refreshToken?: string }
> = {};

/**
 * 1. Exchange Server-Side Authorization Code for Long-lived Access & Refresh tokens
 */
app.post('/api/auth/google-exchange', async (req, res): Promise<any> => {
  const { serverAuthCode, userId } = req.body;

  if (!serverAuthCode || !userId) {
    return res.status(400).json({ error: 'Missing serverAuthCode or userId' });
  }

  try {
    const oauth2Client = getOAuth2Client();
    const { tokens } = await oauth2Client.getToken(serverAuthCode);

    // Save tokens tied to user
    userTokensDB[userId] = {
      accessToken: tokens.access_token || '',
      refreshToken: tokens.refresh_token || undefined,
    };

    res.json({ success: true, message: 'Google authentication successful!' });
  } catch (error: any) {
    console.error('Error exchanging code:', error);
    res
      .status(500)
      .json({ error: 'OAuth exchange failed', details: error.message });
  }
});

/**
 * 2. Retrieve Day Context and Prioritize through Gemini
 */
app.post('/api/schedule/generate', async (req, res): Promise<any> => {
  const { userId, dateStr, manualTasks, preferences } = req.body;

  if (!userId || !dateStr) {
    return res.status(400).json({ error: 'userId and dateStr are required' });
  }

  const tokens = userTokensDB[userId];
  if (!tokens || !tokens.accessToken) {
    return res
      .status(401)
      .json({ error: 'User is not authenticated with Google' });
  }

  try {
    // A. Fetch existing calendar constraints
    const calendarEvents = await getCalendarEventsForDay(
      tokens.accessToken,
      tokens.refreshToken || '',
      dateStr,
    );

    // B. Fetch Gmail actionable alerts
    const gmailTasks = await getRecentGmailTasks(
      tokens.accessToken,
      tokens.refreshToken || '',
    );

    // C. Default preferences if none passed
    const userPrefs = preferences || {
      startWorkingHour: 9,
      endWorkingHour: 17,
      preferBreakEveryMinutes: 90,
      lunchTime: '12:30',
    };

    // D. Optimize through Gemini
    const organizedSchedule = await optimizeDaySchedule(
      dateStr,
      manualTasks || [],
      calendarEvents,
      gmailTasks,
      userPrefs,
    );

    res.json(organizedSchedule);
  } catch (error: any) {
    console.error('Failed scheduling workflow:', error);
    res
      .status(500)
      .json({ error: 'Failed to build day schedule', details: error.message });
  }
});

/**
 * 3. Write Approved Schedule back to Google Calendar
 */
app.post('/api/schedule/sync', async (req, res): Promise<any> => {
  const { userId, tasksToSync } = req.body;

  if (!userId || !tasksToSync) {
    return res
      .status(400)
      .json({ error: 'userId and tasksToSync are required' });
  }

  const tokens = userTokensDB[userId];
  if (!tokens) {
    return res.status(401).json({ error: 'Unauthorized user' });
  }

  try {
    await writeTasksToCalendar(
      tokens.accessToken,
      tokens.refreshToken || '',
      tasksToSync,
    );
    res.json({
      success: true,
      message: 'Schedule successfully written to Google Calendar!',
    });
  } catch (error: any) {
    console.error('Calendar writing error:', error);
    res.status(500).json({
      error: 'Failed to write events to Calendar',
      details: error.message,
    });
  }
});

const PORT = process.env.PORT || 4000;
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    service: 'Momentum Backend',
    version: '1.0.0',
    time: new Date().toISOString(),
  });
});

app.listen(PORT, () => {
  console.log(`Momentum backend serving on port ${PORT}`);
});
