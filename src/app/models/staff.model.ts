// src/app/models/staff.model.ts

import { Bank } from './bank.model';
import { User } from './user.model';  

export interface Staff {
  id: number;
  staff_code: string;   // login id 
  // bank_id: number; // Commented out - not needed
  branch_name?: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  designation?: string;
  employee_id?: string;
  status: string;
  // bank?: Bank; // Commented out - not needed
  created_by?: number | null;        
  creator?: User;                   
  created_at?: string;
  updated_at?: string;
}

export interface StaffPayload {
  // bank_id: number | null; // Commented out - not needed
  branch_name?: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  designation?: string;
  employee_id?: string;
  status: string;
  staff_code?: string; // Added - auto-generated
  password?: string; // Added - auto-generated
  regenerate_password?: boolean;
}

export interface StaffCredentials {
  staff_code: string;
  password: string;
}