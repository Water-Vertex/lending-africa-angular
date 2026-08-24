// src/app/components/admin/pages/customers/customer-list/customer-list.component.ts

import { Component, OnInit, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CustomerService } from '../../../../../services/customer.service';
import { Customer, CustomerDocument} from '../../../../../models/customer.model';

@Component({
    selector: 'app-customer-list',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule],
    templateUrl: './customer-list.html',
    styleUrl: './customer-list.css',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class CustomerList implements OnInit {
    customers: Customer[] = [];
    isLoading = false;
    error: string | null = null;

    // Pagination
    currentPage = 1;
    perPage = 10;
    totalItems = 0;
    totalPages = 0;

    // Filters
    searchTerm = '';
    selectedStatus = '';
    selectedType = '';

    // Delete
    confirmDeleteId: number | null = null;
    deleting: number | null = null;
    deleteError: string | null = null;

    // Stats
    stats: any = null;
    showStats = false;

    // Expose Math to template
    Math = Math;

    uploadedFiles: { name: string; path: string }[] = [];
    replaceDocuments = false;

    constructor(
        private customerService: CustomerService,
        private cdr: ChangeDetectorRef
    ) {}

    ngOnInit(): void {
        this.loadCustomers();
        this.loadStats();
    }

    loadCustomers(): void {
        this.isLoading = true;
        this.error = null;
        this.cdr.detectChanges();

        this.customerService.getCustomers({
            page: this.currentPage,
            per_page: this.perPage,
            status: this.selectedStatus || undefined,
            customer_type: this.selectedType || undefined,
            search: this.searchTerm || undefined
        }).subscribe({
            next: (response) => {
                this.customers = response.data.data;
                this.currentPage = response.data.current_page;
                this.perPage = response.data.per_page;
                this.totalItems = response.data.total;
                this.totalPages = response.data.last_page;
                this.isLoading = false;
                this.cdr.detectChanges();
            },
            error: (error) => {
                this.error = 'Failed to load customers. Please try again.';
                this.isLoading = false;
                console.error('Error loading customers:', error);
                this.cdr.detectChanges();
            }
        });
    }

    loadStats(): void {
        this.customerService.getStats().subscribe({
            next: (response) => {
                this.stats = response.data;
                this.cdr.detectChanges();
            },
            error: (error) => {
                console.error('Error loading stats:', error);
                this.cdr.detectChanges();
            }
        });
    }

    onSearch(): void {
        this.currentPage = 1;
        this.loadCustomers();
    }

    applyFilters(): void {
        this.currentPage = 1;
        this.loadCustomers();
    }

    resetFilters(): void {
        this.searchTerm = '';
        this.selectedStatus = '';
        this.selectedType = '';
        this.applyFilters();
    }

    refreshData(): void {
        this.loadCustomers();
        this.loadStats();
    }

    goToPage(page: number): void {
        if (page >= 1 && page <= this.totalPages) {
            this.currentPage = page;
            this.loadCustomers();
        }
    }

    prevPage(): void {
        if (this.currentPage > 1) {
            this.currentPage--;
            this.loadCustomers();
        }
    }

    nextPage(): void {
        if (this.currentPage < this.totalPages) {
            this.currentPage++;
            this.loadCustomers();
        }
    }

    // Delete methods
    confirmDelete(id: number): void {
        this.confirmDeleteId = id;
        this.deleteError = null;
        this.cdr.detectChanges();
    }

    cancelDelete(): void {
        this.confirmDeleteId = null;
        this.deleting = null;
        this.deleteError = null;
        this.cdr.detectChanges();
    }

    doDelete(): void {
        if (!this.confirmDeleteId) return;
        
        this.deleting = this.confirmDeleteId;
        this.deleteError = null;
        this.cdr.detectChanges();

        this.customerService.deleteCustomer(this.confirmDeleteId).subscribe({
            next: (response) => {
                if (response.success) {
                    this.loadCustomers();
                    this.loadStats();
                    this.deleting = null;
                    this.confirmDeleteId = null;
                    this.cdr.detectChanges();
                } else {
                    this.deleteError = response.message || 'Failed to delete customer.';
                    this.deleting = null;
                    this.cdr.detectChanges();
                }
            },
            error: (error) => {
                const msg = error?.error?.message || error?.message || 'Failed to delete customer. Please try again.';
                this.deleteError = msg;
                this.deleting = null;
                this.cdr.detectChanges();
            }
        });
    }

 getStatusClass(status: string): string {
    const classes = {
        'active': 'bg-green-100 text-green-700',
        'inactive': 'bg-gray-100 text-gray-500',
        'blacklisted': 'bg-red-100 text-red-700'
    };
    return classes[status as keyof typeof classes] || 'bg-gray-100 text-gray-500';
}
    getTypeClass(type: string): string {
        return type === 'personal' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800';
    }

    getStatusBadge(status: string): string {
        const labels = {
            'active': 'Active',
            'inactive': 'Inactive',
            'blacklisted': 'Blacklisted'
        };
        return labels[status as keyof typeof labels] || status;
    }

    getTypeLabel(type: string): string {
        return type === 'personal' ? 'Personal' : 'SME';
    }

    trackById(index: number, customer: Customer): number {
        return customer.id!;
    }

    toggleStats(): void {
        this.showStats = !this.showStats;
        this.cdr.detectChanges();
    }

    // Helper function for pagination calculation
    getStartItem(): number {
        return (this.currentPage - 1) * this.perPage + 1;
    }

    getEndItem(): number {
        return Math.min(this.currentPage * this.perPage, this.totalItems);
    }
}