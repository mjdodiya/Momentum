import crypto from 'node:crypto';

import { google } from 'googleapis';
import { DateTime } from 'luxon';

import { config } from '../config';

/**
 * Returns a configured OAuth2 client using credentials from environment variables.
 */
export function getOAuth2Client() {
  return new google.auth.OAuth2(
    config.google.clientId,
    config.google.clientSecret,
    config.google.redirectUri,
  );
}

/**
 * Fetches existing events for a specific day from the primary calendar
 * so we can avoid double-booking slots.
 */
export async function getCalendarEventsForDay(
  accessToken: string,
  refreshToken: string,
  dateStr: string,
  timeZone: string,
) {
  const oauth2Client = getOAuth2Client();
  oauth2Client.setCredentials({
    access_token: accessToken,
    refresh_token: refreshToken,
  });

  const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

  const startOfDay = DateTime.fromISO(dateStr, { zone: timeZone }).startOf('day');
  const endOfDay = startOfDay.plus({ days: 1 });
  const startUtc = startOfDay.toUTC().toISO();
  const endUtc = endOfDay.toUTC().toISO();

  if (!startOfDay.isValid || !startUtc || !endUtc) {
    throw new Error('Invalid planning date or time zone');
  }

  const response = await calendar.events.list({
    calendarId: 'primary',
    timeMin: startUtc,
    timeMax: endUtc,
    timeZone,
    singleEvents: true,
    orderBy: 'startTime',
  });

  return (response.data.items || []).map((event) => ({
    title: event.summary ?? 'Untitled Event',
    start: event.start?.dateTime ?? event.start?.date ?? undefined,
    end: event.end?.dateTime ?? event.end?.date ?? undefined,
    isAllDay: Boolean(event.start?.date),
  }));
}

/**
 * Fetches recent unread messages or important emails from Gmail to identify tasks.
 */
export async function getRecentGmailTasks(
  accessToken: string,
  refreshToken: string,
) {
  const oauth2Client = getOAuth2Client();
  oauth2Client.setCredentials({
    access_token: accessToken,
    refresh_token: refreshToken,
  });

  const gmail = google.gmail({ version: 'v1', auth: oauth2Client });

  // Look for unread, actionable emails from the last 2 days
  const response = await gmail.users.messages.list({
    userId: 'me',
    q: 'is:unread newer_than:2d',
    maxResults: 15,
  });

  const messages = response.data.messages || [];
  const parsedEmails = [];

  for (const msg of messages) {
    if (!msg.id) continue;
    const detail = await gmail.users.messages.get({
      userId: 'me',
      id: msg.id,
      format: 'minimal',
    });

    const snippet = detail.data.snippet || '';

    // Attempt to pull a subject header
    const headers = detail.data.payload?.headers || [];
    const subjectHeader = headers.find(
      (h) => h.name?.toLowerCase() === 'subject',
    );
    const subject = subjectHeader?.value || 'No Subject';

    parsedEmails.push({ id: msg.id, subject, snippet });
  }

  return parsedEmails;
}

/**
 * Syncs the final generated tasks directly into the user's Google Calendar.
 */
export async function writeTasksToCalendar(
  accessToken: string,
  refreshToken: string,
  tasks: Array<{
    title: string;
    description?: string;
    startTime: string;
    endTime: string;
  }>,
  userId: string,
  timeZone: string,
) {
  const oauth2Client = getOAuth2Client();
  oauth2Client.setCredentials({
    access_token: accessToken,
    refresh_token: refreshToken,
  });

  const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

  for (const task of tasks) {
    const taskId = crypto
      .createHash('sha256')
      .update(`${userId}:${task.title}:${task.startTime}:${task.endTime}`)
      .digest('hex');

    const existing = await calendar.events.list({
      calendarId: 'primary',
      privateExtendedProperty: [`momentumTaskId=${taskId}`],
      maxResults: 1,
    });

    if (existing.data.items?.length) continue;

    await calendar.events.insert({
      calendarId: 'primary',
      requestBody: {
        summary: task.title,
        description: `${task.description ?? ''} (Optimized by Momentum AI)`.trim(),
        start: { dateTime: task.startTime, timeZone },
        end: { dateTime: task.endTime, timeZone },
        extendedProperties: {
          private: { momentumTaskId: taskId },
        },
      },
    });
  }
}
