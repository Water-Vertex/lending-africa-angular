// src/app/services/permission.service.ts

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PermissionService {
  private adminUrl = `${environment.adminApiUrl}`;
  private apiUrl = environment.apiUrl; // ✅ Add this

  constructor(private http: HttpClient) {}

  // ── Permissions ──────────────────────────────────────────────────────────
  
  // Get all permissions (only names)
  getAllPermissions(): Observable<any> {
    return this.http.get<any>(`${this.adminUrl}/permissions`);
  }

  // ── Roles with Permissions ──────────────────────────────────────────────
  
  // Get all roles with their permissions
  getRolesWithPermissions(): Observable<any> {
    return this.http.get<any>(`${this.adminUrl}/roles-with-permissions`);
  }

  // Get permissions for a specific role
  getRolePermissions(roleId: number): Observable<any> {
    return this.http.get<any>(`${this.adminUrl}/permissions/role/${roleId}`);
  }

  // Sync permissions for a role (Assign/Remove)
  syncRolePermissions(roleId: number, permissions: string[]): Observable<any> {
    return this.http.put<any>(`${this.adminUrl}/roles/${roleId}/sync-permissions`, { permissions });
  }

  // ── Users ──────────────────────────────────────────────────────────────────
  
  // Get all users with their roles
  getUsersWithRoles(): Observable<any> {
    return this.http.get<any>(`${this.adminUrl}/users-with-roles`);
  }

  // Assign role to user
  assignRoleToUser(userId: number, role: string): Observable<any> {
    return this.http.post<any>(`${this.adminUrl}/assign-role-to-user`, { user_id: userId, role });
  }

  // ── Current User Permissions ─────────────────────────────────────────────
  
  // ✅ Get current logged-in user's permissions — FULL URL use karein
  getUserPermissions(): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/user/permissions`);
    // OR
    // return this.http.get<string[]>(`http://127.0.0.1:8000/api/user/permissions`);
  }
}