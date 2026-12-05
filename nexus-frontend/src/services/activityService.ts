import api from '../lib/api';
import type { TaskActivityResponse } from '../types';

/**
 * GET /api/tasks/{taskId}/activities
 */
export async function getActivities(
  taskId: number
): Promise<TaskActivityResponse[]> {
  const res = await api.get<TaskActivityResponse[]>(
    `/tasks/${taskId}/activities`
  );
  return res.data;
}
