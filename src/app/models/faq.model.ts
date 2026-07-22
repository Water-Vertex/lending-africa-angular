// src/app/models/faq.model.ts

export interface Faq {
  id?: number;
  question: string;
  answer: string;
  sort_order?: number;
  created_at?: string;
  updated_at?: string;
}

export interface FaqResponse {
  success: boolean;
  data: Faq[];
}

export interface FaqSingleResponse {
  success: boolean;
  message?: string;
  data: Faq;
}