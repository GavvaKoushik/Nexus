import api from '../lib/api';
import type {
  CreateTaskRequest,
  TaskResponse,
  UpdateTaskStatusRequest,
} from '../types';

/**
 * POST /api/projects/{projectId}/tasks
 */
export async function createTask(
  projectId: number,
  data: CreateTaskRequest
): Promise<TaskResponse> {
  const res = await api.post<TaskResponse>(
    `/projects/${projectId}/tasks`,
    data
  );
  return res.data;
}

/**
 * GET /api/projects/{projectId}/tasks
 */
export async function getTasks(projectId: number): Promise<TaskResponse[]> {
  const res = await api.get<TaskResponse[]>(`/projects/${projectId}/tasks`);
  return res.data;
}

/**
 * PATCH /api/projects/{projectId}/tasks/{taskId}/status
 */
export async function updateTaskStatus(
  projectId: number,
  taskId: number,
  data: UpdateTaskStatusRequest
): Promise<TaskResponse> {
  const res = await api.patch<TaskResponse>(
    `/projects/${projectId}/tasks/${taskId}/status`,
    data
  );
  return res.data;
}
