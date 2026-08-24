export interface DashboardStats {
  // Customers
  total_customers: number;
  active_customers: number;
  blacklisted: number;
  personal_customers: number;
  sme_customers: number;

  // Loan Applications
  total_applications: number;
  pending_applications: number;
  approved_loans: number;
  disbursed_loans: number;
  rejected_loans: number;
  closed_loans: number;

  // Financial
  total_disbursed: number;
  total_repaid: number;
  pending_repayments: number;

  // Products
  total_products: number;

  // Inquiries
  total_inquiries: number;
  pending_inquiries: number;
  email_sent_inquiries: number;

  // Documents
  total_documents: number;
  pending_documents: number;

  // Staff
  total_staff: number;
  agreements_pending: number;
agreements_submitted: number;
agreements_expired: number;
}

export interface DashboardResponse {
  success: boolean;
  data: DashboardStats;
}