import api from '../lib/api';
import type {
  CreateOrganizationRequest,
  MyOrganizationResponse,
  AddMemberRequest,
  UserResponse,
} from '../types';

/**
 * POST /api/organizations
 */
export async function createOrganization(
  data: CreateOrganizationRequest
): Promise<MyOrganizationResponse> {
  const res = await api.post('/organizations', data);
  return res.data;
}

/**
 * GET /api/organizations/my
 */
export async function getMyOrganizations(): Promise<MyOrganizationResponse[]> {
  const res = await api.get<MyOrganizationResponse[]>('/organizations/my');
  return res.data;
}

/**
 * POST /api/organizations/{orgId}/members
 */
export async function addMember(
  orgId: number,
  data: AddMemberRequest
): Promise<void> {
  await api.post(`/organizations/${orgId}/members`, data);
}

/**
 * GET /api/organizations/{orgId}/members
 * Note: This endpoint returns UserResponse[] based on the controller
 */
export async function getOrgMembers(orgId: number): Promise<UserResponse[]> {
  const res = await api.get<UserResponse[]>(
    `/organizations/${orgId}/members`
  );
  return res.data;
}

/**
 * PATCH /api/organizations/{orgId}/members/{userId}/role?role=ROLE
 */
export async function updateMemberRole(
  orgId: number,
  userId: number,
  role: string
): Promise<void> {
  await api.patch(
    `/organizations/${orgId}/members/${userId}/role`,
    null,
    { params: { role } }
  );
}

/**
 * DELETE /api/organizations/{orgId}/members/{userId}
 */
export async function removeMember(
  orgId: number,
  userId: number
): Promise<void> {
  await api.delete(`/organizations/${orgId}/members/${userId}`);
}
