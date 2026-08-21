import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import {
  LoanProductResponse,
  BankResponse,
  CustomerByStaffPayload,
  CustomerByStaffListResponse,
  CustomerByStaffCreateResponse,
  CustomerByStaffDetailResponse,
} from '../models/Customerbystaff.model';

@Injectable({
  providedIn: 'root',
})
export class CustomerByStaffService {

  private apiUrl = environment.StaffApiUrl;

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    let headers = new HttpHeaders({
      Accept: 'application/json',
    });
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  }

  getLoanProducts(type?: 'personal' | 'sme'): Observable<LoanProductResponse> {
    let url = `${this.apiUrl}/loan-products`;
    if (type) {
      url += `?type=${type}`;
    }
    return this.http
      .get<LoanProductResponse>(url, { headers: this.getAuthHeaders() })
      .pipe(catchError((error) => throwError(() => error)));
  }

  getBanks(): Observable<BankResponse> {
    return this.http
      .get<BankResponse>(`${this.apiUrl}/banks`, { headers: this.getAuthHeaders() })
      .pipe(catchError((error) => throwError(() => error)));
  }

  /**
   * ignoreId: edit mode mein current customer ka apna email duplicate
   * flag na ho, is liye backend ko customer id bhejte hain jise ignore karna hai.
   */
  checkEmailExists(email: string, ignoreId?: number): Observable<{ exists: boolean }> {
    let url = `${this.apiUrl}/check-email?email=${encodeURIComponent(email)}`;
    if (ignoreId) {
      url += `&ignore_id=${ignoreId}`;
    }
    return this.http
      .get<{ exists: boolean }>(url, { headers: this.getAuthHeaders() })
      .pipe(catchError((error) => {
        console.error('Email check failed:', error);
        return throwError(() => error);
      }));
  }

  getCustomers(page: number = 1): Observable<CustomerByStaffListResponse> {
    return this.http
      .get<CustomerByStaffListResponse>(`${this.apiUrl}/customers?page=${page}`, {
        headers: this.getAuthHeaders(),
      })
      .pipe(catchError((error) => throwError(() => error)));
  }

  /**
   * 🆕 GET /api/staff/customers/{id}
   * Edit form ke liye ek customer ka pura data laata hai.
   */
  getCustomerById(id: number): Observable<CustomerByStaffDetailResponse> {
    return this.http
      .get<CustomerByStaffDetailResponse>(`${this.apiUrl}/customers/${id}`, {
        headers: this.getAuthHeaders(),
      })
      .pipe(catchError((error) => throwError(() => error)));
  }

  createCustomer(payload: CustomerByStaffPayload): Observable<CustomerByStaffCreateResponse> {
    const formData = this.buildFormData(payload);

    return this.http
      .post<CustomerByStaffCreateResponse>(`${this.apiUrl}/customers`, formData, {
        headers: this.getAuthHeaders(),
      })
      .pipe(catchError((error) => throwError(() => error)));
  }

  /**
   * 🆕 POST /api/staff/customers/{id}/update
   * (POST use kiya hai — PUT + multipart/form-data reliably kaam nahi karta)
   * payload.documents mein SIRF nayi (newly added) documents honi chahiye,
   * purani documents jo remove ki gayi hon unke ids removedDocumentIds mein bhejein.
   */
  updateCustomer(
    id: number,
    payload: CustomerByStaffPayload,
    removedDocumentIds: number[] = []
  ): Observable<CustomerByStaffCreateResponse> {
    const formData = this.buildFormData(payload);

    removedDocumentIds.forEach((docId, i) => {
      formData.append(`removed_document_ids[${i}]`, String(docId));
    });

    return this.http
      .post<CustomerByStaffCreateResponse>(`${this.apiUrl}/customers/${id}/update`, formData, {
        headers: this.getAuthHeaders(),
      })
      .pipe(catchError((error) => throwError(() => error)));
  }

  /**
   * 🆕 DELETE /api/staff/customers/{customerId}/documents/{documentId}
   * Standalone single-document delete (optional helper — updateCustomer()
   * already supports bulk removal via removedDocumentIds).
   */
  deleteCustomerDocument(customerId: number, documentId: number): Observable<{ success: boolean; message: string }> {
    return this.http
      .delete<{ success: boolean; message: string }>(
        `${this.apiUrl}/customers/${customerId}/documents/${documentId}`,
        { headers: this.getAuthHeaders() }
      )
      .pipe(catchError((error) => throwError(() => error)));
  }

  private buildFormData(payload: CustomerByStaffPayload): FormData {
    const formData = new FormData();

    const scalarFields: (keyof CustomerByStaffPayload)[] = [
      'customer_type', 'first_name', 'last_name', 'middle_name', 'date_of_birth',
      'gender', 'national_id', 'email', 'phone_primary', 'phone_secondary',
      'occupation', 'monthly_income', 'country', 'state', 'city',
      'local_government_area', 'address', 'status',
      'business_name', 'registration_number', 'tax_number', 'business_type',
      'business_monthly_revenue', 'business_monthly_expense', 'business_address',
      'business_city', 'business_state', 'business_local_government_area',

      'bank_id', 'account_name', 'account_number',

      'cosigner_first_name', 'cosigner_last_name', 'cosigner_middle_name',
      'cosigner_date_of_birth', 'cosigner_occupation', 'cosigner_email',
      'cosigner_phone_primary', 'cosigner_phone_secondary', 'cosigner_address',
      'cosigner_city', 'cosigner_state', 'cosigner_country', 'cosigner_bvn',
      'cosigner_relationship',

      'loan_product_id', 'loan_amount', 'duration_months', 'purpose',
    ];

    scalarFields.forEach((field) => {
      const value = payload[field];
      if (value !== null && value !== undefined && value !== '') {
        formData.append(field, String(value));
      }
    });

    if (payload.cosigner_evidence_of_occupation) {
      formData.append(
        'cosigner_evidence_of_occupation',
        payload.cosigner_evidence_of_occupation,
        payload.cosigner_evidence_of_occupation.name
      );
    }
    if (payload.cosigner_photo_id) {
      formData.append(
        'cosigner_photo_id',
        payload.cosigner_photo_id,
        payload.cosigner_photo_id.name
      );
    }

    (payload.documents || []).forEach((doc, index) => {
      if (doc.document_type) {
        formData.append(`documents[${index}][document_type]`, doc.document_type);
      }
      if (doc.verification_status) {
        formData.append(`documents[${index}][verification_status]`, doc.verification_status);
      }
      if (doc.file) {
        formData.append(`documents[${index}][file]`, doc.file, doc.file.name);
      }
    });

    return formData;
  }
}