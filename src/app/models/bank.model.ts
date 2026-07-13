export interface Bank {
  id: number;
  name: string;
  code: string;
  status: string;
}

export interface BankPayload {
  name: string;
  code: string;
  status: string;
}