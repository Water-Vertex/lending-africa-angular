// import { Component, OnInit } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { FormsModule } from '@angular/forms';
// import { ActivatedRoute, Router, RouterLink } from '@angular/router';
// import { BankService } from '../../../../../services/bank.service';
// import { ToastService } from '../../../../../services/toast.service';
// import { BankPayload } from '../../../../../models/bank.model';

// @Component({
//   selector: 'app-bank-edit',
//   standalone: true,
//   imports: [CommonModule, FormsModule, RouterLink],
//   templateUrl: './bank-edit.html'
// })
// export class BankEdit implements OnInit {

//   // Bank ID from route parameter
//   bankId!: number;
  
//   // Form data model
//   form: BankPayload = { name: '', code: '', status: 'active' };
  
//   // Loading states
//   isLoading = false;      // For loading bank data
//   isSubmitting = false;   // For submit button
  
//   // Validation errors from API
//   errors: { [key: string]: string[] } = {};

//   constructor(
//     private bankService: BankService,
//     private toast: ToastService,
//     private router: Router,
//     private route: ActivatedRoute
//   ) {}

//   /**
//    * Component initialization
//    * Get bank ID from URL and load bank data
//    */
//   ngOnInit(): void {
//     // Get bank ID from route parameter
//     this.bankId = Number(this.route.snapshot.paramMap.get('id'));
//     this.loadBank();
//   }

//   /**
//    * Load bank data from API
//    */
//   loadBank(): void {
//     this.isLoading = true;
    
//     this.bankService.getBank(this.bankId).subscribe({
//       next: (res) => {
//         this.isLoading = false;
//         if (res.success && res.data) {
//           // Populate form with bank data
//           this.form = {
//             name: res.data.name,
//             code: res.data.code,
//             status: res.data.status
//           };
//         }
//       },
//       error: (err) => {
//         this.isLoading = false;
//         this.toast.error('Error', 'Failed to load bank');
//         console.error('Error loading bank:', err);
//       }
//     });
//   }

//   /**
//    * Handle form submission
//    * Validate and update bank data
//    */
//   onSubmit(): void {
//     // Check if required fields are filled
//     if (!this.form.name.trim() || !this.form.code.trim()) {
//       this.toast.error('Error', 'Please fill in all required fields');
//       return;
//     }

//     // Set loading state and clear previous errors
//     this.isSubmitting = true;
//     this.errors = {};

//     // Call API to update bank
//     this.bankService.updateBank(this.bankId, this.form).subscribe({
//       next: (res) => {
//         // Success - redirect to bank list
//         this.isSubmitting = false;
//         this.toast.success('Success', res.message || 'Bank updated successfully');
//         this.router.navigate(['/admin/banks']);
//       },
//       error: (err) => {
//         // Handle error response
//         this.isSubmitting = false;
//         if (err.status === 422) {
//           // Validation errors from backend
//           this.errors = err.error.errors || {};
//           this.toast.error('Validation Error', err.error.message || 'Please check the form');
//         } else {
//           // General error
//           this.toast.error('Error', 'Failed to update bank');
//         }
//       }
//     });
//   }

//   /**
//    * Navigate back to bank list without saving
//    */
//   cancel(): void {
//     this.router.navigate(['/admin/banks']);
//   }
// }


import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { BankService } from '../../../../../services/bank.service';
import { ToastService } from '../../../../../services/toast.service';
import { BankPayload } from '../../../../../models/bank.model';

@Component({
  selector: 'app-bank-edit',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './bank-edit.html'
})
export class BankEdit implements OnInit {

  // Bank ID from route parameter
  bankId!: number;

  // Form data model
  form: BankPayload = { name: '', code: '', status: 'active' };

  // Loading states
  isLoading = false;
  isSubmitting = false;

  // Validation errors from API
  errors: { [key: string]: string[] } = {};

  constructor(
    private bankService: BankService,
    private toast: ToastService,
    private router: Router,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.bankId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadBank();
  }

  loadBank(): void {
    this.isLoading = true;

    this.bankService.getBank(this.bankId).subscribe({
      next: (res) => {
        this.isLoading = false;

        if (res.success && res.data) {
          this.form = {
            name: res.data.name,
            code: res.data.code,
            status: res.data.status
          };

          // Force UI update
          this.cdr.detectChanges();
        }
      },
      error: (err) => {
        this.isLoading = false;
        this.toast.error('Error', 'Failed to load bank');
        console.error('Error loading bank:', err);

        // Update loading state in UI
        this.cdr.detectChanges();
      }
    });
  }

  onSubmit(): void {
    if (!this.form.name.trim() || !this.form.code.trim()) {
      this.toast.error('Error', 'Please fill in all required fields');
      return;
    }

    this.isSubmitting = true;
    this.errors = {};

    this.bankService.updateBank(this.bankId, this.form).subscribe({
      next: (res) => {
        this.isSubmitting = false;
        this.toast.success('Success', res.message || 'Bank updated successfully');
        this.cdr.detectChanges();

        this.router.navigate(['/admin/banks']);
      },
      error: (err) => {
        this.isSubmitting = false;

        if (err.status === 422) {
          this.errors = err.error.errors || {};
          this.toast.error('Validation Error', err.error.message || 'Please check the form');
        } else {
          this.toast.error('Error', 'Failed to update bank');
        }

        // Refresh UI after error
        this.cdr.detectChanges();
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/admin/banks']);
  }
}