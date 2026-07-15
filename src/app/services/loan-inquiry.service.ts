import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  LoanInquiryListResponse,
  LoanInquiryStatsResponse,
} from '../models/loan-inquiry.model';

interface InquiryQueryParams {
  search?: string;
  status?: string;
  loan_type?: string;
  page?: number;
  per_page?: number;
}

@Injectable({
  providedIn: 'root',
})
export class LoanInquiryService {
  private baseUrl = `${environment.apiUrl}/admin/loan-inquiries`;

  constructor(private http: HttpClient) {}

  getInquiries(params: InquiryQueryParams = {}): Observable<LoanInquiryListResponse> {
    let httpParams = new HttpParams();

    Object.keys(params).forEach((key) => {
      const value = (params as Record<string, any>)[key];
      if (value !== undefined && value !== null && value !== '') {
        httpParams = httpParams.set(key, value);
      }
    });

    return this.http.get<LoanInquiryListResponse>(this.baseUrl, { params: httpParams });
  }

  getStats(): Observable<LoanInquiryStatsResponse> {
    return this.http.get<LoanInquiryStatsResponse>(`${this.baseUrl}/stats`);
  }
}