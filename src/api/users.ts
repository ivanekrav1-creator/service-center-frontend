import { request } from './client';
import type { User, UserCreate, UserUpdate } from './types';

export const getCurrentUser = () => request<User>('/api/users/me', { isLogin: true });

export const getUsers = () => request<User[]>('/api/users');

export const createUser = (body: UserCreate) =>
  request<User>('/api/users', { method: 'POST', body });

export const updateUser = (id: string, body: UserUpdate) =>
  request<void>(`/api/users/${id}`, { method: 'PATCH', body });

export const deleteUser = (id: string) => request<void>(`/api/users/${id}`, { method: 'DELETE' });
