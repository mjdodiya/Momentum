import { google } from 'googleapis';

/**
 * Returns a configured OAuth2 client using credentials from environment variables.
 */
export function getOAuth2Client() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI,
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
) {
  const oauth2Client = getOAuth2Client();
  oauth2Client.setCredentials({
    access_token: accessToken,
    refresh_token: refreshToken,
  });

  const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

  // Define the start and end boundary of the requested day
  const startOfDay = new Date(`${dateStr}T00:00:00Z`);
  const endOfDay = new Date(`${dateStr}T23:59:59Z`);

  const response = await calendar.events.list({
    calendarId: 'primary',
    timeMin: startOfDay.toISOString(),
    timeMax: endOfDay.toISOString(),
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
    description: string;
    startTime: string;
    endTime: string;
  }>,
) {
  const oauth2Client = getOAuth2Client();
  oauth2Client.setCredentials({
    access_token: accessToken,
    refresh_token: refreshToken,
  });

  const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

  for (const task of tasks) {
    await calendar.events.insert({
      calendarId: 'primary',
      requestBody: {
        summary: task.title,
        description: `${task.description} (Optimized by Momentum AI)`,
        start: { dateTime: task.startTime },
        end: { dateTime: task.endTime },
      },
    });
  }
}
