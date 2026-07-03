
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

// Add this interface
export interface LogoutResponse {
  success: boolean;
  message: string;
}

// Optional: Add Auth Response base interface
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
  role?: string;
  status: string;
}