export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiErrorBody {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface Pagination {
  page: number;
  pageSize: number;
  total: number;
}

export interface PaginatedResponse<T> {
  success: true;
  data: T[];
  meta: {
    pagination: Pagination;
  };
}

export interface User {
  id: number;
  email: string;
  name: string;
}

export interface LoginResult {
  token: string;
  user: User;
}

export interface Item {
  id: number;
  name: string;
  description: string | null;
  userId: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateItemInput {
  name: string;
  description?: string;
}

export type UpdateItemInput = Partial<CreateItemInput>;

export interface DashboardSummary {
  totalItems: number;
  totalUsers: number;
}

export interface Permission {
  id: number;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePermissionInput {
  name: string;
  description?: string;
}

export interface Role {
  id: number;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RoleWithPermissions extends Role {
  permissions: Permission[];
}

export interface CreateRoleInput {
  name: string;
  description?: string;
}

export type UpdateRoleInput = Partial<CreateRoleInput>;
