import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Policy, PolicyResponse, PolicySingleResponse } from '../models/policy.model';

@Injectable({
  providedIn: 'root'
})
export class PolicyService {
  private baseUrl = `${environment.adminApiUrl}/policies`;

  constructor(private http: HttpClient) {}

  getPolicies(): Observable<PolicyResponse> {
    return this.http.get<PolicyResponse>(this.baseUrl);
  }

  getPolicy(id: number): Observable<PolicySingleResponse> {
    return this.http.get<PolicySingleResponse>(`${this.baseUrl}/${id}`);
  }

  createPolicy(policy: Policy): Observable<PolicySingleResponse> {
    return this.http.post<PolicySingleResponse>(this.baseUrl, policy);
  }

  updatePolicy(id: number, policy: Policy): Observable<PolicySingleResponse> {
    return this.http.put<PolicySingleResponse>(`${this.baseUrl}/${id}`, policy);
  }

  deletePolicy(id: number): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.baseUrl}/${id}`);
  }
}