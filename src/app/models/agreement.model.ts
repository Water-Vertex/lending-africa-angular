export interface Agreement {
  id?: number;
  loan_type: 'sme' | 'personal';
  title: string;
  description: string;
  created_at?: string;
  updated_at?: string;
}

export interface AgreementResponse {
  success: boolean;
  data: Agreement[];
}

export interface AgreementSingleResponse {
  success: boolean;
  message?: string;
  data: Agreement;
}