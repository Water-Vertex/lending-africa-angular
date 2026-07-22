// src/app/services/faq.service.ts

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Faq, FaqResponse, FaqSingleResponse } from '../models/faq.model';

@Injectable({
  providedIn: 'root'
})
export class FaqService {
  private baseUrl = `${environment.apiUrl}/admin/faqs`;

  constructor(private http: HttpClient) {}

  getFaqs(): Observable<FaqResponse> {
    return this.http.get<FaqResponse>(this.baseUrl);
  }

  getFaq(id: number): Observable<FaqSingleResponse> {
    return this.http.get<FaqSingleResponse>(`${this.baseUrl}/${id}`);
  }

  createFaq(faq: Faq): Observable<FaqSingleResponse> {
    return this.http.post<FaqSingleResponse>(this.baseUrl, faq);
  }

  updateFaq(id: number, faq: Faq): Observable<FaqSingleResponse> {
    return this.http.put<FaqSingleResponse>(`${this.baseUrl}/${id}`, faq);
  }

  deleteFaq(id: number): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.baseUrl}/${id}`);
  }
}