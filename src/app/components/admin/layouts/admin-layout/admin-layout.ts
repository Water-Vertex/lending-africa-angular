import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../../services/auth.service';
import { User } from '../../../../models/user.model';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './admin-layout.html',
})
export class AdminLayout implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  
  currentUser: User | null = null;
  userInitials = 'A';
  sidebarOpen = false;
  sidebarCollapsed = false;
  userMenuOpen = false;
  userPermissions: string[] = [];
  
  // 🟢 Loader state
  isLoadingPermissions = true;

  ngOnInit(): void {
    // Current User Load
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user || this.authService.getCurrentUser();
      this.setUserInitials();
      this.cdr.detectChanges();
    });

    // Load Permissions with Loader control
    if (this.authService.isLoggedIn()) {
      this.isLoadingPermissions = true;
      this.authService.loadUserPermissions().subscribe({
        next: (perms) => {
          this.userPermissions = perms;
          this.isLoadingPermissions = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.isLoadingPermissions = false;
          this.cdr.detectChanges();
        }
      });
    } else {
      this.isLoadingPermissions = false;
    }
  }

  hasPermission(permissionName: string): boolean {
    return this.userPermissions.includes(permissionName);
  }

  setUserInitials(): void {
    if (this.currentUser?.first_name) {
      this.userInitials = this.currentUser.first_name.charAt(0).toUpperCase();
    } else if (this.currentUser?.email) {
      this.userInitials = this.currentUser.email.charAt(0).toUpperCase();
    }
  }

  getFullName(): string {
    return this.currentUser?.first_name && this.currentUser?.last_name
      ? `${this.currentUser.first_name} ${this.currentUser.last_name}`
      : 'Admin';
  }

  getEmail(): string {
    return this.currentUser?.email || '';
  }

  toggleSidebar(): void { this.sidebarOpen = !this.sidebarOpen; }
  closeSidebar(): void { this.sidebarOpen = false; }
  toggleCollapse(): void { this.sidebarCollapsed = !this.sidebarCollapsed; }
  collapseSidebar(): void { this.sidebarCollapsed = true; }
  expandSidebar(): void { this.sidebarCollapsed = false; }
  toggleUserMenu(): void { this.userMenuOpen = !this.userMenuOpen; }

  logout(): void {
    this.authService.logout().subscribe({
      next: () => this.handleLogoutSuccess(),
      error: () => this.handleLogoutSuccess()
    });
  }

  private handleLogoutSuccess(): void {
    this.authService.clearAuthData();
    this.router.navigate(['/admin/login']);
  }
}