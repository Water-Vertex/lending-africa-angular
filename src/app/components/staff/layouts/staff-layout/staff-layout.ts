// import { Component, OnInit, inject } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { Router, RouterModule } from '@angular/router';
// import { AuthService } from '../../../../services/auth.service';
// import { User } from '../../../../models/user.model';

// @Component({
//   selector: 'app-staff-layout',
//   standalone: true,
//   imports: [CommonModule, RouterModule],
//   templateUrl: './staff-layout.html',
// })
// export class StaffLayout implements OnInit {
//   private authService = inject(AuthService);
//   private router      = inject(Router);

//   currentUser: User | null = null;
//   userInitials = 'S';

//   sidebarOpen      = false; // mobile off-canvas open/close
//   sidebarCollapsed = false; // desktop icon-only expand/collapse
//   userMenuOpen     = false;

//   ngOnInit(): void {
//     this.authService.currentUser$.subscribe(user => {
//       this.currentUser = user;
//       this.setUserInitials();
//     });

//     if (!this.currentUser) {
//       this.currentUser = this.authService.getCurrentUser();
//       this.setUserInitials();
//     }
//   }

//   setUserInitials(): void {
//     if (this.currentUser?.first_name) {
//       this.userInitials = this.currentUser.first_name.charAt(0).toUpperCase();
//     } else if (this.currentUser?.email) {
//       this.userInitials = this.currentUser.email.charAt(0).toUpperCase();
//     }
//   }

//   getFullName(): string {
//     if (this.currentUser?.first_name && this.currentUser?.last_name) {
//       return `${this.currentUser.first_name} ${this.currentUser.last_name}`;
//     }
//     return 'Staff';
//   }

//   getEmail(): string {
//     return this.currentUser?.email || '';
//   }

//   toggleSidebar(): void {
//     this.sidebarOpen = !this.sidebarOpen;
//   }

//   closeSidebar(): void {
//     this.sidebarOpen = false;
//   }

//   toggleCollapse(): void {
//     this.sidebarCollapsed = !this.sidebarCollapsed;
//   }

//   toggleUserMenu(): void {
//     this.userMenuOpen = !this.userMenuOpen;
//   }

//   logout(): void {
//     this.authService.staffLogout().subscribe({
//       next: () => this.router.navigate(['/staff/login']),
//       error: () => {
//         this.authService.clearAuthData();
//         this.router.navigate(['/staff/login']);
//       }
//     });
//   }
// }

import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../../services/auth.service';
import { User } from '../../../../models/user.model';

@Component({
  selector: 'app-staff-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './staff-layout.html',
})
export class StaffLayout implements OnInit {
  private authService = inject(AuthService);
  private router      = inject(Router);

  currentUser: User | null = null;
  userInitials = 'S';

  sidebarOpen      = false; // mobile off-canvas open/close
  sidebarCollapsed = true;  // desktop icon-only expand/collapse - default collapsed
  userMenuOpen     = false;

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      this.setUserInitials();
    });

    if (!this.currentUser) {
      this.currentUser = this.authService.getCurrentUser();
      this.setUserInitials();
    }
  }

  setUserInitials(): void {
    if (this.currentUser?.first_name) {
      this.userInitials = this.currentUser.first_name.charAt(0).toUpperCase();
    } else if (this.currentUser?.email) {
      this.userInitials = this.currentUser.email.charAt(0).toUpperCase();
    }
  }

  getFullName(): string {
    if (this.currentUser?.first_name && this.currentUser?.last_name) {
      return `${this.currentUser.first_name} ${this.currentUser.last_name}`;
    }
    return 'Staff';
  }

  getEmail(): string {
    return this.currentUser?.email || '';
  }

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  closeSidebar(): void {
    this.sidebarOpen = false;
  }

  toggleCollapse(): void {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }

  collapseSidebar(): void {
    this.sidebarCollapsed = true;
  }

  expandSidebar(): void {
    this.sidebarCollapsed = false;
  }

  toggleUserMenu(): void {
    this.userMenuOpen = !this.userMenuOpen;
  }

  logout(): void {
    this.authService.staffLogout().subscribe({
      next: () => this.router.navigate(['/staff/login']),
      error: () => {
        this.authService.clearAuthData();
        this.router.navigate(['/staff/login']);
      }
    });
  }
}