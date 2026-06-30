import { GoogleGenAI, Type } from '@google/genai';

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is missing');
  }

  return new GoogleGenAI({ apiKey });
} // Standard unified SDK initialization

export interface TaskPreference {
  startWorkingHour: number; // e.g. 9 for 09:00
  endWorkingHour: number; // e.g. 18 for 18:00
  preferBreakEveryMinutes: number;
  lunchTime: string; // e.g. "12:00"
}

/**
 * Sends client tasks, fetched emails, and booked calendar slots to Gemini.
 * Gemini will output an optimized, chronologically sorted, non-overlapping itinerary.
 */
export async function optimizeDaySchedule(
  dateStr: string,
  manualTasks: Array<{
    title: string;
    estDurationMinutes: number;
    importance: 'HIGH' | 'MEDIUM' | 'LOW';
  }>,
  existingEvents: Array<{
    title: string;
    start: string | null | undefined;
    end: string | null | undefined;
    isAllDay: boolean;
  }>,
  gmailSnippets: Array<{ subject: string; snippet: string }>,
  preferences: TaskPreference,
) {
  const prompt = `
    You are an elite productivity scheduler. Construct a highly optimized, logical daily plan for date ${dateStr}.
    
    User Preferences:
    - Target work hours: From hour ${preferences.startWorkingHour}:00 to ${preferences.endWorkingHour}:00
    - Break preference: Prefer a break every ${preferences.preferBreakEveryMinutes} minutes.
    - Lunch time target: ${preferences.lunchTime}
    
    Here are the elements you MUST plan around or include:
    1. FIXED CALENDAR EVENTS (Do not move or overlap these!):
       ${JSON.stringify(existingEvents)}
    
    2. USER MANUAL TASKS TO BE SCHEDULED:
       ${JSON.stringify(manualTasks)}
    
    3. RECENT INBOX NOTIFICATIONS (Evaluate if any require an actionable task today):
       ${JSON.stringify(gmailSnippets)}
    
    Instructions:
    - Sort the tasks by priority and logical order (tackle highest friction/highest importance tasks when fresh, if possible).
    - Schedule manual tasks and any high-priority tasks extracted from the Gmail notifications within the free gaps of the Fixed Calendar Events.
    - Respect the working hour limits and allocate reasonable breaks.
    - Ensure start and end times do not overlap.
    - Output the output *exactly* in the structured JSON format provided.
  `;

  // Define JSON Schema matching the desired structured output
  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      daySummary: {
        type: Type.STRING,
        description:
          'A short strategic explanation of how the tasks are prioritized and structured for the day.',
      },
      tasks: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            startTime: {
              type: Type.STRING,
              description: 'ISO 8601 date-time string of when the task starts.',
            },
            endTime: {
              type: Type.STRING,
              description: 'ISO 8601 date-time string of when the task ends.',
            },
            priority: { type: Type.STRING, enum: ['HIGH', 'MEDIUM', 'LOW'] },
            source: {
              type: Type.STRING,
              enum: ['GMAIL', 'MANUAL', 'CALENDAR_FIXED'],
            },
          },
          required: ['title', 'startTime', 'endTime', 'priority', 'source'],
        },
      },
    },
    required: ['daySummary', 'tasks'],
  };

  const response = await getGeminiClient().models.generateContent({
    model: 'gemini-2.5-flash', // Utilizing highly performant multimodal model
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: responseSchema,
    },
  });

  if (!response.text) {
    throw new Error('Failed to generate content from Gemini');
  }

  return JSON.parse(response.text);
}
