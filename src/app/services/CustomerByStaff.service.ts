// import { Injectable } from '@angular/core';
// import { HttpClient, HttpHeaders } from '@angular/common/http';
// import { Observable, throwError } from 'rxjs';
// import { catchError } from 'rxjs/operators';
// import { environment } from '../../environments/environment';
// import {
//   LoanProductResponse,
//   CustomerByStaffPayload,
//   CustomerByStaffListResponse,
//   CustomerByStaffCreateResponse,
// } from '../models/Customerbystaff.model';

// @Injectable({
//   providedIn: 'root',
// })
// export class CustomerByStaffService {

//   // Staff base URL, environment.ts se
//   private apiUrl = environment.StaffApiUrl;

//   constructor(private http: HttpClient) {}

//   // Sirf token wala header (FormData ke liye Content-Type manually set NAHI karni,
//   // warna browser boundary set nahi kar payega aur upload fail ho jayega)
//   private getAuthHeaders(): HttpHeaders {
//     const token = localStorage.getItem('token');
//     let headers = new HttpHeaders({
//       Accept: 'application/json',
//     });
//     if (token) {
//       headers = headers.set('Authorization', `Bearer ${token}`);
//     }
//     return headers;
//   }

//   /**
//    * GET /api/staff/loan-products
//    * Form ke "Loan Application" step ke liye active loan products.
//    * type = 'personal' | 'sme' pass kar ke pre-filter bhi kar sakte hain.
//    */
//   getLoanProducts(type?: 'personal' | 'sme'): Observable<LoanProductResponse> {
//     let url = `${this.apiUrl}/loan-products`;
//     if (type) {
//       url += `?type=${type}`;
//     }
//     return this.http
//       .get<LoanProductResponse>(url, { headers: this.getAuthHeaders() })
//       .pipe(catchError((error) => throwError(() => error)));
//   }


//    checkEmailExists(email: string): Observable<{ exists: boolean }> {
//     const url = `${this.apiUrl}/check-email?email=${encodeURIComponent(email)}`;
//     return this.http
//       .get<{ exists: boolean }>(url, {
//         headers: this.getAuthHeaders(),
//       })
//       .pipe(catchError((error) => {
//         console.error('Email check failed:', error);
//         return throwError(() => error);
//       }));
//   }


//   /**
//    * GET /api/staff/customers
//    * Logged-in staff ke through register kiye gaye customers ki list.
//    */
//   getCustomers(page: number = 1): Observable<CustomerByStaffListResponse> {
//     return this.http
//       .get<CustomerByStaffListResponse>(`${this.apiUrl}/customers?page=${page}`, {
//         headers: this.getAuthHeaders(),
//       })
//       .pipe(catchError((error) => throwError(() => error)));
//   }

//   /**
//    * POST /api/staff/customers
//    * Naya customer + business (SME) + documents + loan application create karna.
//    * FormData use hoti hai kyunke files (documents) bhi jaate hain.
//    */
//   createCustomer(payload: CustomerByStaffPayload): Observable<CustomerByStaffCreateResponse> {
//     const formData = this.buildFormData(payload);

//     return this.http
//       .post<CustomerByStaffCreateResponse>(`${this.apiUrl}/customers`, formData, {
//         headers: this.getAuthHeaders(),
//       })
//       .pipe(catchError((error) => throwError(() => error)));
//   }

//   /**
//    * Payload object ko multipart/form-data me convert karta hai,
//    * documents[index][field] naming Laravel validation rules ke mutabiq.
//    */
//   private buildFormData(payload: CustomerByStaffPayload): FormData {
//     const formData = new FormData();

//     const scalarFields: (keyof CustomerByStaffPayload)[] = [
//       'customer_type', 'first_name', 'last_name', 'middle_name', 'date_of_birth',
//       'gender', 'national_id', 'email', 'phone_primary', 'phone_secondary',
//       'occupation', 'monthly_income', 'country', 'state', 'city',
//       'local_government_area', 'address', 'status',
//       'business_name', 'registration_number', 'tax_number', 'business_type',
//       'business_monthly_revenue', 'business_monthly_expense', 'business_address',
//       'business_city', 'business_state', 'business_local_government_area',
//       'loan_product_id', 'loan_amount', 'duration_months', 'purpose',
//     ];

//     scalarFields.forEach((field) => {
//       const value = payload[field];
//       if (value !== null && value !== undefined && value !== '') {
//         formData.append(field, String(value));
//       }
//     });

//     (payload.documents || []).forEach((doc, index) => {
//       if (doc.document_type) {
//         formData.append(`documents[${index}][document_type]`, doc.document_type);
//       }
//       if (doc.verification_status) {
//         formData.append(`documents[${index}][verification_status]`, doc.verification_status);
//       }
//       if (doc.file) {
//         formData.append(`documents[${index}][file]`, doc.file, doc.file.name);
//       }
//     });

//     return formData;
//   }
// }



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

  checkEmailExists(email: string): Observable<{ exists: boolean }> {
    const url = `${this.apiUrl}/check-email?email=${encodeURIComponent(email)}`;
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

  createCustomer(payload: CustomerByStaffPayload): Observable<CustomerByStaffCreateResponse> {
    const formData = this.buildFormData(payload);

    return this.http
      .post<CustomerByStaffCreateResponse>(`${this.apiUrl}/customers`, formData, {
        headers: this.getAuthHeaders(),
      })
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