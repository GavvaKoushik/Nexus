import api from '../lib/api';
import type { CreateCommentRequest, CommentResponse } from '../types';

/**
 * POST /api/tasks/{taskId}/comments
 */
export async function addComment(
  taskId: number,
  data: CreateCommentRequest
): Promise<CommentResponse> {
  const res = await api.post<CommentResponse>(
    `/tasks/${taskId}/comments`,
    data
  );
  return res.data;
}

/**
 * GET /api/tasks/{taskId}/comments
 */
export async function getComments(taskId: number): Promise<CommentResponse[]> {
  const res = await api.get<CommentResponse[]>(`/tasks/${taskId}/comments`);
  return res.data;
}
