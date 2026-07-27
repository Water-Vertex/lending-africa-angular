import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PolicyService } from '../../../../../services/policy.service';
import { Policy } from '../../../../../models/policy.model';

@Component({
  selector: 'app-policy-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './policy-list.html'
})
export class PolicyList implements OnInit {
  policies: Policy[] = [];
  filteredPolicies: Policy[] = [];
  searchTerm: string = '';

  isLoading: boolean = false;
  deleting: number | null = null;

  confirmDeleteId: number | null = null;

  error: string = '';

  constructor(
    private policyService: PolicyService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadPolicies();
  }

  loadPolicies(): void {
    this.isLoading = true;
    this.error = '';
    this.cdr.detectChanges();

    this.policyService.getPolicies().subscribe({
      next: (res) => {
        this.policies = res.data || res || [];
        this.applySearch();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = err?.error?.message || err?.message || 'Failed to load policies';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  refreshData(): void {
    this.loadPolicies();
  }

  onSearch(): void {
    this.applySearch();
    this.cdr.detectChanges();
  }

  applySearch(): void {
    const term = this.searchTerm.trim().toLowerCase();
    if (!term) {
      this.filteredPolicies = [...this.policies];
      return;
    }
    this.filteredPolicies = this.policies.filter(p =>
      p.title?.toLowerCase().includes(term) || false
    );
  }

  confirmDelete(id: number): void {
    this.confirmDeleteId = id;
    this.deleting = null;
    this.cdr.detectChanges();
  }

  cancelDelete(): void {
    this.confirmDeleteId = null;
    this.deleting = null;
    this.cdr.detectChanges();
  }

  doDelete(): void {
    if (!this.confirmDeleteId) return;
    
    const id = this.confirmDeleteId;
    this.deleting = id;
    this.cdr.detectChanges();

    console.log('Deleting policy with ID:', id);

    this.policyService.deletePolicy(id).subscribe({
      next: (response) => {
        console.log('Delete response:', response);
        // Remove from list
        this.policies = this.policies.filter(p => p.id !== id);
        this.applySearch();
        this.deleting = null;
        this.confirmDeleteId = null;
        this.error = '';
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Delete error:', err);
        this.error = err?.error?.message || err?.message || 'Failed to delete policy';
        this.deleting = null;
        // Don't close modal on error so user can try again
        this.cdr.detectChanges();
      }
    });
  }

  trackById(index: number, item: Policy): number {
    return item?.id ?? index;
  }
}