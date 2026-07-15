export interface LoanInquiry {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  loan_type: 'personal' | 'sme';
  loan_amount: string;
  preferred_bank: string;
  loan_purpose: string;
  token: string;
  email_sent: boolean;
  email_sent_at: string | null;
  email_verified_at: string | null;
  status: 'pending' | 'email_sent' | 'verified' | 'completed' | 'expired';
  created_at: string;
  updated_at: string;
}

export interface LoanInquiryMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface LoanInquiryListResponse {
  success: boolean;
  data: LoanInquiry[];
  meta: LoanInquiryMeta;
}

export interface LoanInquiryStats {
  total: number;
  pending: number;
  email_sent: number;
  verified: number;
  completed: number;
  expired: number;
}

export interface LoanInquiryStatsResponse {
  success: boolean;
  data: LoanInquiryStats;
}