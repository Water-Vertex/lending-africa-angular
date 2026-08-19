import { Role } from './role.model';
// import { Bank } from './bank.model';

export interface UserPayload {
  role_id: number | null;
  // bank_id: number | null; 
  branch: string | null;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  password?: string;
  status: string;
}

export interface LoginResponse {
  success: boolean;
  user: User;
  token: string;
  message?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LogoutResponse {
  success: boolean;
  message: string;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
}

export interface User {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  role_id: number;             
  // bank_id: number | null;      
  branch: string | null;      
  role?: Role;                  
  // bank?: Bank;                
  status: string;
  created_at?: string;
  updated_at?: string;
}