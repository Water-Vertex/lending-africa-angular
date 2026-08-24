export interface Customer {
  id?: number;
  customer_code?: string;
  customer_type: string;
  first_name: string;
  last_name: string;
  middle_name?: string;
  date_of_birth?: string;
  gender?: string;
  national_id?: string;
  email?: string;
  phone_primary: string;
  phone_secondary?: string;
  occupation?: string;
  monthly_income?: number;
  country?: string;
  state?: string;
  city?: string;
  local_government_area?: string;
  address?: string;
  status: string;
  documents?: CustomerDocument[];
  businesses?: Business[];
  bank_accounts?: CustomerBankAccount[];
  loan_applications?: LoanApplication[];
  created_at?: string;
  updated_at?: string;
}

export interface CustomerDocument {
  id?: number;
  document_type: string;
  file_url?: string;  
  file_path: string;
  verification_status?: string;
  created_at?: string;
}

export interface Business {
  id: number;
  business_name: string;
  registration_number?: string;
  tax_number?: string;
  business_type?: string;
  monthly_revenue?: string;
  monthly_expense?: string;
  address?: string;
  city?: string;
  state?: string;
  local_government_area?: string;
  status: string;
}

export interface CustomerBankAccount {
  id: number;
  bank_id: number;
  account_name: string;
  account_number: string;
  bank?: { id: number; name: string; code?: string };
}
export interface CoSigner {
  id: number;
  first_name: string;
  last_name: string;
  middle_name?: string | null;
  relationship?: string | null;
  bvn?: string | null;
  phone_primary: string;
  phone_secondary?: string | null;
  email?: string | null;
  occupation?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  photo_id?: string | null;
  photo_id_url?: string | null;
  evidence_of_occupation?: string | null;
  evidence_of_occupation_url?: string | null;
}
export interface LoanApplication {
  id: number;
  application_no: string;
  loan_amount: string;
  duration_months: number;
  purpose: string;
  status: string;
  application_date: string;
  loan_product?: { id: number; name: string; loan_type: string };
  business?: Business;
  co_signers?: CoSigner[];
}

export interface CustomerStats {
    total_customers: number;
    active_customers: number;
    inactive_customers: number;
    blacklisted_customers: number;
    personal_customers: number;
    sme_customers: number;
    total_documents: number;
    pending_verification: number;
}

export interface PaginatedResponse<T> {
    success: boolean;
    data: {
        current_page: number;
        data: T[];
        first_page_url: string;
        from: number;
        last_page: number;
        last_page_url: string;
        links: any[];
        next_page_url: string | null;
        path: string;
        per_page: number;
        prev_page_url: string | null;
        to: number;
        total: number;
    };
    message: string;
}

export interface ApiResponse<T> {
    success: boolean;
    data: T;
    message: string;
}
export interface CoSignerDocument {
  id: number;
  document_type: string;
  file_path: string;
  file_url?: string;
  verification_status: 'pending' | 'verified' | 'rejected';
  created_at: string;
}