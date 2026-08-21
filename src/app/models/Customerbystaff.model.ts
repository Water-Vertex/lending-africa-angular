// ============================================================
// Customer By Staff — Models
// ============================================================

export type CustomerType = 'personal' | 'sme';
export type Gender = 'male' | 'female' | 'other';
export type CustomerStatus = 'active' | 'inactive' | 'blacklisted';
export type DocumentType = 'national_id' | 'passport' | 'driver_license' | 'other';
export type VerificationStatus = 'pending' | 'verified' | 'rejected';

// ---------- Loan Product ----------
export interface LoanProduct {
  id: number;
  name: string;
  loan_type: CustomerType;
  minimum_amount: number;
  maximum_amount: number;
  interest_rate?: number;
  processing_fee?: number;
  late_fee?: number;
    minimum_duration_month: number;
  duration_months?: number;
  description?: string;
  status: 'active' | 'inactive';
}

export interface LoanProductResponse {
  success: boolean;
  data: LoanProduct[];
}

// ---------- Bank ----------
export interface Bank {
  id: number;
  name: string;
  code?: string;
  status: string;
}

export interface BankResponse {
  success: boolean;
  data: Bank[];
}

// ---------- Document row ----------
export interface CustomerDocumentRow {
  id?: number;              // present only for existing (already-saved) documents
  document_type: DocumentType;
  file: File | null;
  verification_status: VerificationStatus;
}

// ---------- Create / Update payload ----------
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

  // Bank Details
  bank_id: number | null;
  account_name: string;
  account_number: string;

  // Co-signer
  cosigner_first_name: string;
  cosigner_last_name: string;
  cosigner_middle_name?: string | null;
  cosigner_date_of_birth?: string | null;
  cosigner_occupation?: string | null;
  cosigner_evidence_of_occupation?: File | null;
  cosigner_email?: string | null;
  cosigner_phone_primary: string;
  cosigner_phone_secondary?: string | null;
  cosigner_address?: string | null;
  cosigner_city?: string | null;
  cosigner_state?: string | null;
  cosigner_country?: string | null;
  cosigner_bvn?: string | null;
  cosigner_photo_id?: File | null;
  cosigner_relationship?: string | null;

  // Loan application
  loan_product_id: number | null;
  loan_amount: number | null;
  duration_months: number | null;
  purpose: string;

  // Only NEW documents added during this session (existing ones are
  // handled separately via removedDocumentIds when updating)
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

// 🆕 Customer Bank Account
export interface CustomerBankAccount {
  id: number;
  customer_id: number;
  bank_id: number;
  account_name: string;
  account_number: string;
  bank?: Bank;
}

// 🆕 Co-signer
export interface CoSigner {
  id: number;
  application_id: number;
  first_name: string;
  last_name: string;
  middle_name?: string | null;
  date_of_birth?: string | null;
  occupation?: string | null;
  evidence_of_occupation?: string | null;
  email?: string | null;
  phone_primary: string;
  phone_secondary?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  bvn?: string | null;
  photo_id?: string | null;
  relationship?: string | null;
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
  bank_accounts?: CustomerBankAccount[];
  bankAccounts?: CustomerBankAccount[]; // eager-loaded relation name from the API
  created_at?: string;
  updated_at?: string;
  loanApplications?: LoanApplication[];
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
  co_signer?: CoSigner;
  coSigner?: CoSigner; // eager-loaded relation name from the API
  loanProduct?: LoanProduct;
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
    bank_account: CustomerBankAccount;
    co_signer: CoSigner;
    loan_application: LoanApplication;
  };
}

// 🆕 GET /api/staff/customers/{id} response — full customer detail for edit form
export interface CustomerByStaffDetailResponse {
  success: boolean;
  message?: string;
  data: Customer;
}

export interface ApiErrorResponse {
  success: false;
  errors: { [key: string]: string[] };
}