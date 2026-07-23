// src/app/components/admin/pages/contact/contact-list/contact-list.ts

import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ContactService } from '../../../../../services/contact.service';
import { Contact } from '../../../../../models/contact.model';

@Component({
  selector: 'app-contact-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './contact-list.html',
  styleUrl: './contact-list.css'
})
export class ContactList implements OnInit {
  contacts: Contact[] = [];
  filteredContacts: Contact[] = [];
  isLoading = false;
  error = '';
  searchTerm = '';

  constructor(
    private contactService: ContactService,
    private cdr: ChangeDetectorRef  // ← Add this
  ) {}

  ngOnInit(): void {
    this.loadContacts();
  }

  loadContacts(): void {
    this.isLoading = true;
    this.error = '';

    this.contactService.getContacts().subscribe({
      next: (response) => {
        if (response.success) {
          this.contacts = response.data;
          this.filteredContacts = response.data;
          this.cdr.detectChanges();  // ← Force change detection
        }
        this.isLoading = false;
        this.cdr.detectChanges();  // ← Force change detection
      },
      error: (err) => {
        this.error = 'Failed to load contact inquiries. Please try again.';
        this.isLoading = false;
        this.cdr.detectChanges();  // ← Force change detection
        console.error(err);
      }
    });
  }

  onSearch(): void {
    const term = this.searchTerm.toLowerCase().trim();

    if (!term) {
      this.filteredContacts = this.contacts;
    } else {
      this.filteredContacts = this.contacts.filter(contact =>
        contact.name.toLowerCase().includes(term) ||
        contact.email.toLowerCase().includes(term) ||
        contact.phone.toLowerCase().includes(term)
      );
    }
    this.cdr.detectChanges();  // ← Force change detection
  }

  refreshData(): void {
    this.loadContacts();
  }

  trackById(index: number, item: Contact): number {
    return item.id ?? index;
  }
}