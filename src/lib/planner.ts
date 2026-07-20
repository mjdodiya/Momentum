import { apiRequest } from './api';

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

function getLocalDate() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');

  return `${now.getFullYear()}-${month}-${day}`;
}

export async function getTodayPlanner(
  manualTasks: ManualTask[] = [],
): Promise<PlannerResponse> {
  return apiRequest<PlannerResponse>('/api/schedule/generate', {
    method: 'POST',
    body: {
      date: getLocalDate(),
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      manualTasks,
    },
  });
}

export async function syncPlanner(tasks: PlannerTask[]) {
  return apiRequest<{ success: true }>('/api/schedule/sync', {
    method: 'POST',
    body: {
      tasks,
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    },
  });
}

export async function healthCheck() {
  return apiRequest<{ status: string }>('/health');
}
