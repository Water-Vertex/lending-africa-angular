// src/app/models/loan-application.model.ts

export interface LoanApplicationCustomer {
  id: number;
  customer_code?: string;
  first_name: string;
  last_name: string;
  email?: string | null;
  phone_primary?: string;
}

export interface LoanApplicationBusiness {
  id: number;
  business_name: string;
}

export interface LoanApplicationProduct {
  id: number;
  name: string;
  loan_type: 'personal' | 'sme';
}

export interface LoanApplication {
  id: number;
  application_no: string;
  customer_id: number;
  customer?: LoanApplicationCustomer;
  business_id?: number | null;
  business?: LoanApplicationBusiness | null;
  loan_product_id: number;
  loan_product?: LoanApplicationProduct;
  loan_amount: string | number;
  duration_months: number;
  purpose: string;
  status: 'draft' | 'submitted' | 'under_review' | 'approved' | 'rejected' | 'disbursed' | 'closed';
  remarks?: string | null;
  application_date: string;
  created_at: string;
}

export interface LoanApplicationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface LoanApplicationListResponse {
  success: boolean;
  data: LoanApplication[];
  meta: LoanApplicationMeta;
}

export interface LoanApplicationStats {
  total: number;
  submitted: number;
  under_review: number;
  approved: number;
  rejected: number;
}

export interface LoanApplicationStatsResponse {
  success: boolean;
  data: LoanApplicationStats;
}

export interface LoanApplicationSingleResponse {
  success: boolean;
  message?: string;
  data: LoanApplication;
}