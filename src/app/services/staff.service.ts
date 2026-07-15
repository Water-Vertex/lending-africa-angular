import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { StaffPayload } from '../models/staff.model';

@Injectable({
  providedIn: 'root'
})
export class StaffService {

  private apiUrl = environment.adminApiUrl + '/staff';
  private banksApiUrl = environment.adminApiUrl + '/banks';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    let headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    });
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  }

  /*
  |--------------------------------------------------------------------------
  | STAFF
  |--------------------------------------------------------------------------
  */

  getStaffList(): Observable<any> {
    return this.http.get<any>(this.apiUrl, {
      headers: this.getHeaders()
    }).pipe(
      catchError(error => throwError(() => error))
    );
  }

  getStaff(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`, {
      headers: this.getHeaders()
    }).pipe(
      map(response => {
        if (response.success !== undefined) return response;
        else if (response.id) return { success: true, data: response };
        else if (response.data) return { success: true, ...response };
        else throw new Error('Invalid response structure');
      }),
      catchError(error => throwError(() => error))
    );
  }

  createStaff(data: StaffPayload): Observable<any> {
    return this.http.post<any>(this.apiUrl, data, {
      headers: this.getHeaders()
    }).pipe(
      catchError(error => throwError(() => error))
    );
  }

  updateStaff(id: number, data: StaffPayload): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, data, {
      headers: this.getHeaders()
    }).pipe(
      catchError(error => throwError(() => error))
    );
  }

  deleteStaff(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`, {
      headers: this.getHeaders()
    }).pipe(
      catchError(error => throwError(() => error))
    );
  }

 
// getLastStaffCode(): Observable<any> {
//   return this.http.get(`${this.apiUrl}/last-code`);
// }

getLastStaffCode(bankId: number): Observable<any> {
  return this.http.get(`${this.apiUrl}/last-code?bank_id=${bankId}`);
}

  /*
  |--------------------------------------------------------------------------
  | BANKS (for dropdown)
  |--------------------------------------------------------------------------
  */

  getBanks(): Observable<any> {
    return this.http.get<any>(this.banksApiUrl, {
      headers: this.getHeaders()
    }).pipe(
      catchError(error => throwError(() => error))
    );
  }
}