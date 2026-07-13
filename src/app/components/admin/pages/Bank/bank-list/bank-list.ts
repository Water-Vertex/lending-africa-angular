import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { BankService } from '../../../../../services/bank.service';
import { ToastService } from '../../../../../services/toast.service';
import { Bank } from '../../../../../models/bank.model';

@Component({
  selector: 'app-bank-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './bank-list.html'
})
export class BankList implements OnInit {

  banks: Bank[] = [];
  filteredBanks: Bank[] = [];
  isLoading = false;
  searchTerm = '';

  constructor(
    private bankService: BankService,
    private toast: ToastService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadBanks();
  }

  loadBanks(): void {
    this.isLoading = true;
    this.cdr.detectChanges();

    this.bankService.getBanks().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.banks = res.data;
          this.filteredBanks = [...res.data];
        }
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isLoading = false;
        this.cdr.detectChanges();
        this.toast.error('Error', 'Failed to load banks');
        console.error('Error loading banks:', err);
      }
    });
  }

  refreshData(): void {
    this.searchTerm = '';
    this.loadBanks();
  }

  onSearch(): void {
    const term = this.searchTerm.trim().toLowerCase();
    if (!term) {
      this.filteredBanks = [...this.banks];
    } else {
      this.filteredBanks = this.banks.filter(b =>
        b.name.toLowerCase().includes(term) ||
        b.code.toLowerCase().includes(term)
      );
    }
    this.cdr.detectChanges();
  }

  deleteBank(id: number): void {
    if (!confirm('Are you sure you want to delete this bank?')) return;

    this.bankService.deleteBank(id).subscribe({
      next: (res) => {
        this.toast.success('Success', res.message || 'Bank deleted successfully');
        this.banks = this.banks.filter(b => b.id !== id);
        this.filteredBanks = this.filteredBanks.filter(b => b.id !== id);
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.toast.error('Error', err.error?.message || 'Failed to delete bank');
        console.error('Error deleting bank:', err);
        this.cdr.detectChanges();
      }
    });
  }

  trackById(index: number, bank: Bank): number {
    return bank.id;
  }
}