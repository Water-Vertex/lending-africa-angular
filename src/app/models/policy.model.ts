export interface Policy {
  id?: number;
  title: string;
  slug?: string;
  content: string;
  status?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface PolicyResponse {
  success: boolean;
  data: Policy[];
}

export interface PolicySingleResponse {
  success: boolean;
  data: Policy;
  message?: string;
}