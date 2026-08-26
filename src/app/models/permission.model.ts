// src/app/models/permission.model.ts

export interface Role {
  id: number;
  name: string;
  permissions: string[];
  guard_name?: string;
  created_at?: string;
  updated_at?: string;
}

export interface AppUser {
  id: number;
  name: string;
  email: string;
  roles: string[];
  created_at?: string;
  updated_at?: string;
}

export interface Permission {
  id: number;
  name: string;
  guard_name: string;
  created_at: string;
  updated_at: string;
}

export interface PermissionResponse {
  success: boolean;
  data: Permission[] | string[];
  message?: string;
}

export interface RoleResponse {
  success: boolean;
  data: Role[];
  message?: string;
}

export interface UserResponse {
  success: boolean;
  data: AppUser[];
  message?: string;
}