import { auth } from './firebase';

const API_URL = 'http://172.25.136.232:4000';
// Example:
// const API_URL = "http://192.168.29.103:4000";

export interface PlannerTask {
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  source: 'MANUAL' | 'GMAIL' | 'CALENDAR_FIXED';
}

export interface PlannerResponse {
  daySummary: string;
  tasks: PlannerTask[];
}

export interface ManualTask {
  title: string;
  estDurationMinutes: number;
  importance: 'HIGH' | 'MEDIUM' | 'LOW';
}

async function getHeaders() {
  const user = auth.currentUser;

  if (!user) {
    throw new Error('User not logged in');
  }

  const idToken = await user.getIdToken();

  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${idToken}`,
  };
}

export async function getTodayPlanner(
  manualTasks: ManualTask[] = [],
): Promise<PlannerResponse> {
  const headers = await getHeaders();

  const today = new Date().toISOString().split('T')[0];

  const response = await fetch(`${API_URL}/api/schedule/generate`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      userId: auth.currentUser?.uid,
      dateStr: today,
      manualTasks,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error);
  }

  return response.json();
}

export async function syncPlanner(tasks: PlannerTask[]) {
  const headers = await getHeaders();

  const response = await fetch(`${API_URL}/api/schedule/sync`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      userId: auth.currentUser?.uid,
      tasksToSync: tasks,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error);
  }

  return response.json();
}

export async function healthCheck() {
  const response = await fetch(`${API_URL}/health`);

  if (!response.ok) {
    throw new Error('Backend offline');
  }

  return response.json();
}
