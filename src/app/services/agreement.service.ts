import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Agreement, AgreementResponse, AgreementSingleResponse } from '../models/agreement.model';

@Injectable({
  providedIn: 'root'
})
export class AgreementService {
  private baseUrl = `${environment.apiUrl}/admin/loan-agreement-templates`;

  constructor(private http: HttpClient) {}

  getAgreements(): Observable<AgreementResponse> {
    return this.http.get<AgreementResponse>(this.baseUrl);
  }

  getAgreement(id: number): Observable<AgreementSingleResponse> {
    return this.http.get<AgreementSingleResponse>(`${this.baseUrl}/${id}`);
  }

  createAgreement(agreement: Agreement): Observable<AgreementSingleResponse> {
    return this.http.post<AgreementSingleResponse>(this.baseUrl, agreement);
  }

  updateAgreement(id: number, agreement: Agreement): Observable<AgreementSingleResponse> {
    return this.http.put<AgreementSingleResponse>(`${this.baseUrl}/${id}`, agreement);
  }

  deleteAgreement(id: number): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.baseUrl}/${id}`);
  }
}