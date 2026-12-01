// Типы соответствуют api-schemas/common/schemas.yaml и enums.yaml бэкенда

export type Role = 'ADMIN' | 'OPERATOR';
export type OrderStatus = 'IN_PROGRESS' | 'COMPLETED';

export interface User {
  id: string;
  username: string;
  role: Role;
}

export interface UserCreate {
  username: string;
  password: string;
  role: Role;
}

export type UserUpdate = Partial<UserCreate>;

export interface Order {
  id: string;
  productName: string;
  brand: string;
  ownerFio: string;
  ownerPhone: string;
  repairCost: number;
  acceptanceDate: string; // YYYY-MM-DD
  plannedIssueDate: string;
  issueDate: string | null;
  status: OrderStatus;
}

export interface OrderInput {
  productName: string;
  brand: string;
  ownerFio: string;
  ownerPhone: string;
  repairCost: number;
  plannedIssueDate: string;
}

export interface OrderFilters {
  status: OrderStatus | '';
  from: string;
  to: string;
}

export interface Income {
  from: string;
  to: string;
  total: number;
}
