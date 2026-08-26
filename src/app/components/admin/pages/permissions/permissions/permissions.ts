// src/app/components/admin/pages/permissions/permissions.component.ts

import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PermissionService } from '../../../../../services/permission.service';

interface Role {
  id: number;
  name: string;
  permissions: string[];
  guard_name?: string;
  created_at?: string;
  updated_at?: string;
}

interface User {
  id: number;
  name: string;
  email: string;
  roles: string[];
  created_at?: string;
  updated_at?: string;
}

@Component({
  selector: 'app-permissions',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './permissions.html',
  styleUrls: ['./permissions.css'],
})
export class Permissions implements OnInit {
  loading = true;
  saveLoading = false;

  // Data
  allPermissions: string[] = [];
  roles: Role[] = [];
  users: User[] = [];

  // Selected role
  selectedRole: Role | null = null;
  expandedModule: string | null = null;

  // Grouped permissions
  permissionGroups: { [module: string]: string[] } = {};
  permissionModules: string[] = [];

  constructor(
    private permissionService: PermissionService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.loading = true;
    this.cdr.detectChanges();

    // First load permissions
    this.permissionService.getAllPermissions().subscribe({
      next: (res) => {
        if (res.success) {
          this.allPermissions = res.data;
          this.groupPermissions();
          this.loadRolesWithPermissions();
        } else {
          this.loading = false;
          this.cdr.detectChanges();
        }
      },
      error: (err) => {
        console.error('Error loading permissions:', err);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  groupPermissions(): void {
    const groups: { [module: string]: string[] } = {};

    this.allPermissions.forEach((perm) => {
      // Split permission name: view_users -> module = users
      const parts = perm.split('_');
      let module = 'general';
      if (parts.length > 1) {
        module = parts.slice(1).join('_');
      }

      if (!groups[module]) {
        groups[module] = [];
      }
      groups[module].push(perm);
    });

    this.permissionGroups = groups;
    this.permissionModules = Object.keys(groups).sort();
  }

  loadRolesWithPermissions(): void {
    this.permissionService.getRolesWithPermissions().subscribe({
      next: (res) => {
        if (res.success) {
          this.roles = res.data;
          if (this.roles.length > 0) {
            this.selectRole(this.roles[0]);
          }
          this.loadUsers();
        } else {
          this.loading = false;
          this.cdr.detectChanges();
        }
      },
      error: (err) => {
        console.error('Error loading roles:', err);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  loadUsers(): void {
    this.permissionService.getUsersWithRoles().subscribe({
      next: (res) => {
        if (res.success) {
          this.users = res.data;
        }
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading users:', err);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  selectRole(role: Role): void {
    this.selectedRole = role;
    this.expandedModule = null;
    this.cdr.detectChanges();
  }

  toggleModule(module: string, event: Event): void {
    event.stopPropagation();
    this.expandedModule = this.expandedModule === module ? null : module;
    this.cdr.detectChanges();
  }

  hasPermission(perm: string): boolean {
    return !!this.selectedRole?.permissions?.includes(perm);
  }

  togglePermission(perm: string): void {
    if (!this.selectedRole || this.selectedRole.name === 'super_admin') return;

    const idx = this.selectedRole.permissions.indexOf(perm);
    if (idx > -1) {
      this.selectedRole.permissions.splice(idx, 1);
    } else {
      this.selectedRole.permissions.push(perm);
    }
    this.cdr.detectChanges();
  }

  toggleAllModulePermissions(module: string, event: Event): void {
    event.stopPropagation();
    if (!this.selectedRole || this.selectedRole.name === 'super_admin') return;

    const isChecked = this.isModuleAllChecked(module);
    const perms = this.permissionGroups[module];

    if (isChecked) {
      perms.forEach(p => {
        const idx = this.selectedRole!.permissions.indexOf(p);
        if (idx > -1) {
          this.selectedRole!.permissions.splice(idx, 1);
        }
      });
    } else {
      perms.forEach(p => {
        if (!this.selectedRole!.permissions.includes(p)) {
          this.selectedRole!.permissions.push(p);
        }
      });
    }
    this.cdr.detectChanges();
  }

  isModuleAllChecked(module: string): boolean {
    if (!this.selectedRole) return false;
    return this.permissionGroups[module].every((p) =>
      this.selectedRole!.permissions.includes(p)
    );
  }

  isModuleSomeChecked(module: string): boolean {
    if (!this.selectedRole) return false;
    const perms = this.permissionGroups[module];
    const checkedCount = perms.filter((p) =>
      this.selectedRole!.permissions.includes(p)
    ).length;
    return checkedCount > 0 && checkedCount < perms.length;
  }

  savePermissions(): void {
    if (!this.selectedRole) return;

    this.saveLoading = true;
    this.cdr.detectChanges();

    this.permissionService.syncRolePermissions(
      this.selectedRole.id,
      this.selectedRole.permissions
    ).subscribe({
      next: (res) => {
        if (res.success) {
          alert('Permissions saved successfully!');
          // Reload roles to get updated permissions
          this.loadRolesWithPermissions();
        }
        this.saveLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error saving permissions:', err);
        alert('Failed to save permissions. Please try again.');
        this.saveLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  getRoleClass(role: string): string {
    switch (role) {
      case 'super_admin': return 'bg-red-100 text-red-700';
      case 'admin': return 'bg-blue-100 text-blue-700';
      case 'manager': return 'bg-purple-100 text-purple-700';
      case 'accounts': return 'bg-green-100 text-green-700';
      case 'executive': return 'bg-yellow-100 text-yellow-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  }

  getInitials(name: string): string {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }

  // Replaces underscores with spaces (used instead of a custom pipe)
  formatText(value: string | null | undefined): string {
    if (!value) return '';
    return value.replace(/_/g, ' ');
  }
}