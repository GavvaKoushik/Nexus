import api from '../lib/api';
import type { AttachmentResponse } from '../types';

/**
 * POST /api/tasks/{taskId}/attachments
 * Upload is multipart/form-data with a "file" field.
 */
export async function uploadAttachment(
  taskId: number,
  file: File
): Promise<AttachmentResponse> {
  const formData = new FormData();
  formData.append('file', file);

  const res = await api.post<AttachmentResponse>(
    `/tasks/${taskId}/attachments`,
    formData,
    {
      headers: { 'Content-Type': 'multipart/form-data' },
    }
  );
  return res.data;
}

/**
 * GET /api/tasks/{taskId}/attachments
 */
export async function getAttachments(
  taskId: number
): Promise<AttachmentResponse[]> {
  const res = await api.get<AttachmentResponse[]>(
    `/tasks/${taskId}/attachments`
  );
  return res.data;
}

/**
 * GET /api/tasks/{taskId}/attachments/download/{attachmentId}
 * Returns a download URL for the attachment.
 */
export function getAttachmentDownloadUrl(
  taskId: number,
  attachmentId: number
): string {
  const token = localStorage.getItem('nexus_token');
  return `http://localhost:8080/api/tasks/${taskId}/attachments/download/${attachmentId}?token=${token}`;
}

/**
 * Download attachment as a blob (alternative that uses the auth header).
 */
export async function downloadAttachment(
  taskId: number,
  attachmentId: number
): Promise<Blob> {
  const res = await api.get(
    `/tasks/${taskId}/attachments/download/${attachmentId}`,
    { responseType: 'blob' }
  );
  return res.data;
}
