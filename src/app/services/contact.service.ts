// src/app/services/contact.service.ts

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Contact, ContactResponse, ContactSingleResponse } from '../models/contact.model';

@Injectable({
  providedIn: 'root'
})
export class ContactService {
  private baseUrl = `${environment.adminApiUrl}/contacts`;

  constructor(private http: HttpClient) {}

  getContacts(): Observable<ContactResponse> {
    return this.http.get<ContactResponse>(this.baseUrl);
  }

  getContact(id: number): Observable<ContactSingleResponse> {
    return this.http.get<ContactSingleResponse>(`${this.baseUrl}/${id}`);
  }
}