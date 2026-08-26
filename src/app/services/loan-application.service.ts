import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  LoanApplicationListResponse,
  LoanApplicationSingleResponse,
  LoanApplicationStatsResponse,
} from '../models/loan-application.model';

export interface LoanApplicationQuery {
  search?: string;
  status?: string;
  loan_type?: string;
  page?: number;
  per_page?: number;
}

@Injectable({
  providedIn: 'root',
})
export class LoanApplicationService {
  private baseUrl = `${environment.apiUrl}/admin/loan-applications`;

  constructor(private http: HttpClient) {}

  getApplications(query: LoanApplicationQuery): Observable<LoanApplicationListResponse> {
    let params = new HttpParams();

    if (query.search) params = params.set('search', query.search);
    if (query.status) params = params.set('status', query.status);
    if (query.loan_type) params = params.set('loan_type', query.loan_type);
    if (query.page) params = params.set('page', query.page);
    if (query.per_page) params = params.set('per_page', query.per_page);

    return this.http.get<LoanApplicationListResponse>(this.baseUrl, { params });
  }

  getStats(): Observable<LoanApplicationStatsResponse> {
    return this.http.get<LoanApplicationStatsResponse>(`${this.baseUrl}/stats`);
  }

 getApplication(id: number): Observable<any> {
  return this.http.get(`${this.baseUrl}/${id}`);
}

  updateStatus(id: number, status: string): Observable<LoanApplicationSingleResponse> {
    return this.http.patch<LoanApplicationSingleResponse>(`${this.baseUrl}/${id}/status`, { status });
  }

  approve(id: number, message: string): Observable<any> {
  return this.http.post(`${this.baseUrl}/${id}/approve`, { message });
}

reject(id: number, reason: string): Observable<any> {
  return this.http.post(`${this.baseUrl}/${id}/reject`, { reason });
}

requestAdditionalInfo(id: number, message: string): Observable<any> {
  return this.http.post(`${this.baseUrl}/${id}/request-additional-info`, { message });
}


// ── Download Agreement ──────────────────────────────────────────────────────
downloadAgreement(applicationId: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/${applicationId}/download-agreement`, {
        responseType: 'blob',
        observe: 'response',
    });
}

}