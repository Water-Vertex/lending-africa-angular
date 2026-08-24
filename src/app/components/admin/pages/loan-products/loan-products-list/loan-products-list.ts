// src/app/components/admin/pages/loan-products/loan-products-list/loan-products-list.ts

import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { LoanProductService } from '../../../../../services/loan-product.service';
import { LoanProduct } from '../../../../../models/loan-product.model';

@Component({
  selector: 'app-loan-product-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './loan-products-list.html',
})
export class LoanProductList implements OnInit {
  private svc = inject(LoanProductService);
  private cdr = inject(ChangeDetectorRef);

  products: LoanProduct[] = [];
  loading  = true;
  deleting: number | null = null;
  toggling: number | null = null;
  error    = '';

  // Filters
  search    = '';
  status    = '';
  loanType  = '';

  // Delete confirm
  confirmDeleteId: number | null = null;

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.error   = '';
    this.svc.getAll({ search: this.search, status: this.status, loan_type: this.loanType }).subscribe({
      next : res  => {
        this.products = res.data;
        this.loading = false;
        this.cdr.markForCheck();
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'Failed to load loan products.';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  toggleStatus(p: LoanProduct): void {
    this.toggling = p.id!;
    this.svc.toggleStatus(p.id!).subscribe({
      next : res => {
        const idx = this.products.findIndex(x => x.id === p.id);
        if (idx > -1) this.products[idx] = res.data;
        this.toggling = null;
        this.cdr.markForCheck();
      },
      error: () => {
        this.toggling = null;
        this.cdr.markForCheck();
      },
    });
  }

  confirmDelete(id: number): void { 
    this.confirmDeleteId = id; 
    this.cdr.markForCheck();
  }
  
  cancelDelete(): void { 
    this.confirmDeleteId = null; 
    this.cdr.markForCheck();
  }

  doDelete(): void {
    if (!this.confirmDeleteId) return;
    this.deleting = this.confirmDeleteId;
    this.confirmDeleteId = null;
    this.svc.delete(this.deleting).subscribe({
      next : () => {
        this.products = this.products.filter(p => p.id !== this.deleting);
        this.deleting = null;
        this.cdr.markForCheck();
      },
      error: (e) => {
        this.error = e.error?.message || 'Delete failed.';
        this.deleting = null;
        this.cdr.markForCheck();
      },
    });
  }

  // ✅ Add this method
  trackById(index: number, product: LoanProduct): number {
    return product.id!;
  }

  formatCurrency(v: number): string {
    return '₦' + Number(v).toLocaleString();
  }
}