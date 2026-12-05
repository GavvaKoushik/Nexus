import api from '../lib/api';
import type { CreateProjectRequest, ProjectResponse } from '../types';

/**
 * POST /api/organizations/{orgId}/projects
 */
export async function createProject(
  orgId: number,
  data: CreateProjectRequest
): Promise<ProjectResponse> {
  const res = await api.post<ProjectResponse>(
    `/organizations/${orgId}/projects`,
    data
  );
  return res.data;
}

/**
 * GET /api/organizations/{orgId}/projects
 */
export async function getProjects(orgId: number): Promise<ProjectResponse[]> {
  const res = await api.get<ProjectResponse[]>(
    `/organizations/${orgId}/projects`
  );
  return res.data;
}
