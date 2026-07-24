// ============================================================
// Customer By Staff — Models
// Laravel CustomerByStaffController se map kiye gaye interfaces
// ============================================================

export type CustomerType = 'personal' | 'sme';
export type Gender = 'male' | 'female' | 'other';
export type CustomerStatus = 'active' | 'inactive' | 'blacklisted';
export type DocumentType = 'national_id' | 'passport' | 'driver_license' | 'other';
export type VerificationStatus = 'pending' | 'verified' | 'rejected';

// ---------- Loan Product (dropdown ke liye) ----------
export interface LoanProduct {
  id: number;
  name: string;
  loan_type: CustomerType;
  minimum_amount: number;
  maximum_amount: number;
  interest_rate?: number;
  processing_fee?: number;
  late_fee?: number;
  duration_months?: number;
  description?: string;
  status: 'active' | 'inactive';
}

export interface LoanProductResponse {
  success: boolean;
  data: LoanProduct[];
}

// ---------- Document row (form ke andar dynamic rows) ----------
export interface CustomerDocumentRow {
  document_type: DocumentType;
  file: File | null;
  verification_status: VerificationStatus;
}

// ---------- Customer + Business + Loan payload (create ke liye) ----------
export interface CustomerByStaffPayload {
  customer_type: CustomerType;
  first_name: string;
  last_name: string;
  middle_name?: string | null;
  date_of_birth?: string | null;
  gender?: Gender | '' | null;
  national_id?: string | null;
  email?: string | null;
  phone_primary: string;
  phone_secondary?: string | null;
  occupation?: string | null;
  monthly_income?: number | null;
  country?: string | null;
  state?: string | null;
  city?: string | null;
  local_government_area?: string | null;
  address?: string | null;
  status?: CustomerStatus;

  // SME only
  business_name?: string | null;
  registration_number?: string | null;
  tax_number?: string | null;
  business_type?: string | null;
  business_monthly_revenue?: number | null;
  business_monthly_expense?: number | null;
  business_address?: string | null;
  business_city?: string | null;
  business_state?: string | null;
  business_local_government_area?: string | null;

  // Loan application
  loan_product_id: number | null;
  loan_amount: number | null;
  duration_months: number | null;
  purpose: string;

  // Documents (form control ke liye alag rakha, submit pe FormData banegi)
  documents?: CustomerDocumentRow[];
}

// ---------- API response shapes ----------
export interface Business {
  id: number;
  customer_id: number;
  business_name: string;
  registration_number?: string | null;
  tax_number?: string | null;
  business_type?: string | null;
  monthly_revenue?: number | null;
  monthly_expense?: number | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  local_government_area?: string | null;
  status: string;
}

export interface CustomerDocument {
  id: number;
  customer_id: number;
  document_type: DocumentType;
  file_path: string;
  verification_status: VerificationStatus;
}

export interface Customer {
  id: number;
  customer_code: string;
  customer_type: CustomerType;
  first_name: string;
  last_name: string;
  middle_name?: string | null;
  full_name?: string;
  date_of_birth?: string | null;
  gender?: Gender | null;
  national_id?: string | null;
  email?: string | null;
  phone_primary: string;
  phone_secondary?: string | null;
  occupation?: string | null;
  monthly_income?: number | null;
  country?: string | null;
  state?: string | null;
  city?: string | null;
  local_government_area?: string | null;
  address?: string | null;
  status: CustomerStatus;
  business?: Business | null;
  documents?: CustomerDocument[];
  created_at?: string;
  updated_at?: string;
    loanApplications?: LoanApplication[];  // ✅ CamelCase (existing)
  loan_applications?: LoanApplication[];
}

export interface LoanApplication {
  id: number;
  application_no: string;
  customer_id: number;
  business_id?: number | null;
  loan_product_id: number;
  loan_amount: number;
  duration_months: number;
  purpose: string;
  status: string;
  application_date: string;
}

export interface CustomerByStaff {
  id: number;
  customer_id: number;
  customer_code: string;
  staff_id: number;
  staff_code: string;
  customer?: Customer;
}

export interface CustomerByStaffListResponse {
  success: boolean;
  data: {
    current_page: number;
    data: CustomerByStaff[];
    last_page: number;
    total: number;
    per_page: number;
  };
}

export interface CustomerByStaffCreateResponse {
  success: boolean;
  message: string;
  data: {
    customer: Customer;
    loan_application: LoanApplication;
  };
}

export interface ApiErrorResponse {
  success: false;
  errors: { [key: string]: string[] };
}