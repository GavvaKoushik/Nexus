import api from '../lib/api';
import type {
  CreateUserRequest,
  LoginRequest,
  LoginResponse,
  UserResponse,
} from '../types';

/**
 * POST /api/auth/login
 */
export async function login(data: LoginRequest): Promise<LoginResponse> {
  const res = await api.post<LoginResponse>('/auth/login', data);
  return res.data;
}

/**
 * POST /api/users  (registration)
 */
export async function register(data: CreateUserRequest): Promise<UserResponse> {
  const res = await api.post<UserResponse>('/users', data);
  return res.data;
}

/**
 * GET /api/users  (list all users — public endpoint)
 */
export async function getAllUsers(): Promise<UserResponse[]> {
  const res = await api.get<UserResponse[]>('/users');
  return res.data;
}
