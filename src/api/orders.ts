import { request } from './client';
import type { Income, Order, OrderFilters, OrderInput } from './types';

export const getOrders = (f: OrderFilters) =>
  request<Order[]>('/api/orders', { query: { status: f.status, from: f.from, to: f.to } });

export const getUncompletedOrders = () => request<Order[]>('/api/orders/uncompleted');

export const createOrder = (body: OrderInput) =>
  request<Order>('/api/orders', { method: 'POST', body });

export const updateOrder = (id: string, body: Partial<OrderInput>) =>
  request<void>(`/api/orders/${id}`, { method: 'PATCH', body });

export const completeOrder = (id: string) =>
  request<Order>(`/api/orders/${id}/complete`, { method: 'PATCH' });

export const deleteOrder = (id: string) => request<void>(`/api/orders/${id}`, { method: 'DELETE' });

export const getIncome = (from: string, to: string) =>
  request<Income>('/api/orders/income', { query: { from, to } });
