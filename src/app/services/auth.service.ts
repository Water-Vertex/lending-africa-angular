import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Router } from '@angular/router';
import { LoginRequest, User } from '../models/user.model';
import { environment } from '../../environments/environment';
import { isPlatformBrowser } from '@angular/common';
import { PermissionService } from './permission.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private adminApiUrl = environment.adminApiUrl;
  private staffApiUrl = environment.StaffApiUrl;
  private apiUrl = environment.apiUrl;

  private currentUserSubject = new BehaviorSubject<User | null>(null);
  currentUser$ = this.currentUserSubject.asObservable();
  
  // ✅ Permissions Subject
  private userPermissionsSubject = new BehaviorSubject<string[]>([]);
  userPermissions$ = this.userPermissionsSubject.asObservable();
  
  private isInitialized = false;

  constructor(
    private http: HttpClient,
    private router: Router,
    private permissionService: PermissionService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.initialize();
  }

  private initialize(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadUserFromStorage();
      this.isInitialized = true;
    }
  }

  private storeAuth(token: string, userData: any) {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      this.currentUserSubject.next(userData);
    }
  }
// ========== ADMIN LOGIN ==========
login(credentials: LoginRequest) {
  return this.http.post<any>(`${this.adminApiUrl}/login`, credentials).pipe(
    tap(res => {
      if (res.success) {
        this.storeAuth(res.token, res.user);
        // ✅ Sirf ADMIN ke liye permissions load karein
        this.loadUserPermissions().subscribe();
      }
    })
  );
}

// ========== STAFF LOGIN ==========
staffLogin(credentials: { staff_code: string; password: string }) {
  return this.http.post<any>(`${this.staffApiUrl}/login`, credentials).pipe(
    tap(res => {
      if (res.success) {
        this.storeAuth(res.token, res.staff);
       
      }
    })
  );
}

  // ========== ADMIN LOGOUT ==========
  logout(): Observable<any> {
    const token = this.getToken();
    let headers = new HttpHeaders({
      'Accept': 'application/json',
      'Content-Type': 'application/json'
    });
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }

    return this.http.post(`${this.adminApiUrl}/logout`, {}, { headers }).pipe(
      tap({
        next: () => {
          this.clearAuthData();
          this.router.navigate(['/login']);
        },
        error: () => {
          this.clearAuthData();
          this.router.navigate(['/login']);
        }
      })
    );
  }

  // ========== STAFF LOGOUT ==========
  staffLogout(): Observable<any> {
    const token = this.getToken();
    let headers = new HttpHeaders({
      'Accept': 'application/json',
      'Content-Type': 'application/json'
    });
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }

    return this.http.post(`${this.staffApiUrl}/logout`, {}, { headers }).pipe(
      tap({
        next: () => {
          this.clearAuthData();
          this.router.navigate(['/staff/login']);
        },
        error: () => {
          this.clearAuthData();
          this.router.navigate(['/staff/login']);
        }
      })
    );
  }

  // ============================================================
  // ✅ PERMISSIONS METHODS
  // ============================================================

  /**
   * Load current user's permissions from API
   */
  loadUserPermissions(): Observable<string[]> {
    return this.permissionService.getUserPermissions().pipe(
      tap((permissions) => {
        this.userPermissionsSubject.next(permissions);
        if (isPlatformBrowser(this.platformId)) {
          localStorage.setItem('user_permissions', JSON.stringify(permissions));
        }
      })
    );
  }

  /**
   * Check if user has a specific permission
   */
  hasPermission(permissionName: string): boolean {
    const permissions = this.userPermissionsSubject.getValue();
    return permissions.includes(permissionName);
  }

  /**
   * Get current user permissions
   */
  getPermissions(): string[] {
    return this.userPermissionsSubject.getValue();
  }

  // ========== SHARED HELPERS ==========

  clearAuthData(): void {
    this.clearStorage();
    this.currentUserSubject.next(null);
    this.userPermissionsSubject.next([]);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('user_permissions');
    }
  }

  isLoggedIn(): boolean {
    if (isPlatformBrowser(this.platformId)) {
      return !!this.getToken();
    }
    return false;
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  waitForInitialization(): Promise<boolean> {
    return new Promise((resolve) => {
      if (this.isInitialized) {
        resolve(this.isLoggedIn());
      } else {
        const interval = setInterval(() => {
          if (this.isInitialized) {
            clearInterval(interval);
            resolve(this.isLoggedIn());
          }
        }, 100);
      }
    });
  }

  getToken(): string | null {
    if (isPlatformBrowser(this.platformId)) {
      return localStorage.getItem('token');
    }
    return null;
  }

  private getUser(): User | null {
    if (!isPlatformBrowser(this.platformId)) return null;

    const userStr = localStorage.getItem('user');
    if (!userStr || userStr === 'undefined' || userStr === 'null') {
      return null;
    }
    try {
      return JSON.parse(userStr);
    } catch {
      localStorage.removeItem('user');
      return null;
    }
  }

  private loadUserFromStorage(): void {
    const token = this.getToken();
    const user = this.getUser();
    if (token && user) {
      this.currentUserSubject.next(user);
      
      // ✅ Storage se permissions load karein
      if (isPlatformBrowser(this.platformId)) {
        const perms = localStorage.getItem('user_permissions');
        if (perms) {
          try {
            this.userPermissionsSubject.next(JSON.parse(perms));
          } catch {
            // Silently fail
          }
        }
      }
    } else {
      this.currentUserSubject.next(null);
      this.userPermissionsSubject.next([]);
    }
  }

  private clearStorage(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  }

  // ============================================================
  // FORGOT / RESET PASSWORD
  // ============================================================

  /**
   * Admin Forgot Password
   */
  forgotPassword(email: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/forgot-password`, { email });
  }

  /**
   * Admin Reset Password
   */
  resetPassword(data: {
    email: string;
    token: string;
    password: string;
    password_confirmation: string;
  }): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/reset-password`, data);
  }

  /**
   * Staff Forgot Password
   */
  staffForgotPassword(data: { email: string }): Observable<any> {
    return this.http.post(`${this.staffApiUrl}/forgot-password`, data);
  }

  /**
   * Staff Reset Password
   */
  staffResetPassword(data: {
    email: string;
    token: string;
    password: string;
    password_confirmation: string;
  }): Observable<any> {
    return this.http.post(`${this.staffApiUrl}/reset-password`, data);
  }
}


