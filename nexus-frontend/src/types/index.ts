// ============================================================
// Auth / User types — matches backend DTOs exactly
// ============================================================

export interface CreateUserRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
}

export interface UserResponse {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
}

// ============================================================
// Organization types
// ============================================================

export interface CreateOrganizationRequest {
  name: string;
  slug: string;
}

export interface MyOrganizationResponse {
  organizationId: number;
  name: string;
  slug: string;
  role: OrganizationRole;
}

export type OrganizationRole = 'OWNER' | 'ADMIN' | 'MEMBER';

export interface AddMemberRequest {
  email: string;
  role: string;
}

// ============================================================
// Project types
// ============================================================

export interface CreateProjectRequest {
  name: string;
  key: string;
  description?: string;
}

export interface ProjectResponse {
  id: number;
  name: string;
  key: string;
  description: string | null;
  organizationId: number;
  createdAt: string;
}

// ============================================================
// Task types
// ============================================================

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface CreateTaskRequest {
  title: string;
  description?: string;
  priority: TaskPriority;
  assigneeId?: number | null;
  dueDate?: string | null;
}

export interface TaskResponse {
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  projectId: number;
  reporterId: number;
  assigneeId: number | null;
  createdAt: string;
  updatedAt: string;
  dueDate: string | null;
}

export interface UpdateTaskStatusRequest {
  status: TaskStatus;
}

// ============================================================
// Comment types
// ============================================================

export interface CreateCommentRequest {
  content: string;
}

export interface CommentResponse {
  id: number;
  content: string;
  taskId: number;
  userId: number;
  createdAt: string;
}

// ============================================================
// Attachment types
// ============================================================

export interface AttachmentResponse {
  id: number;
  fileName: string;
  fileType: string;
  fileSize: number;
  taskId: number;
  uploadedBy: number;
  uploadedAt: string;
}

// ============================================================
// Activity types
// ============================================================

export type ActivityType =
  | 'TASK_CREATED'
  | 'TASK_UPDATED'
  | 'STATUS_CHANGED'
  | 'TASK_ASSIGNED'
  | 'COMMENT_ADDED'
  | 'ATTACHMENT_ADDED';

export interface TaskActivityResponse {
  id: number;
  type: ActivityType;
  description: string;
  taskId: number;
  userId: number;
  createdAt: string;
}

// ============================================================
// API error shape from GlobalExceptionHandler
// ============================================================

export interface ApiError {
  message?: string;
  error?: string;
  [key: string]: string | undefined;
}
