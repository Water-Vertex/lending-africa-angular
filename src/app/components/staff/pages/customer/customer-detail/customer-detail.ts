// // src/app/components/staff/pages/customer/customer-detail/customer-detail.component.ts

// import { Component, OnInit } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { Router } from '@angular/router';

// export interface CustomerSuccessData {
//   customer_name: string;
//   customer_code: string;
//   customer_type: string;
//   phone_primary: string;
//   email: string;
//   application_no: string;
//   loan_amount: number;
//   duration_months: number;
//   status: string;
// }

// @Component({
//   selector: 'app-customer-detail',
//   standalone: true,
//   imports: [CommonModule],
//   templateUrl: './customer-detail.html',
//   styleUrl: './customer-detail.css',
// })
// export class CustomerDetail implements OnInit {
//   data: CustomerSuccessData | null = null;

//   constructor(private router: Router) {}

//   ngOnInit(): void {
//   // Log everything to debug
//   console.log('=== CUSTOMER DETAIL DEBUG ===');
//   console.log('Current URL:', this.router.url);
//   console.log('History State:', history.state);
//   console.log('History State Type:', typeof history.state);
//   console.log('History State Keys:', Object.keys(history.state || {}));
  
//   const state = history.state as CustomerSuccessData;
//   console.log('Parsed State:', state);
//   console.log('Customer Code:', state?.customer_code);
  
//   if (state && state.customer_code) {
//     this.data = state;
//     console.log('✅ Data set successfully!', this.data);
//   } else {
//     console.warn('❌ No customer data found in history.state');
//     // Don't redirect immediately - let's see what's happening
//     // this.router.navigate(['/staff/dashboard']);
//   }
// }
//   goToCustomerList(): void {
//     this.router.navigate(['/staff/dashboard']);
//   }

//   addAnotherCustomer(): void {
//     this.router.navigate(['/staff/customers/add']);
//   }
// }




import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

export interface CustomerSuccessData {
  customer_name: string;
  customer_code: string;
  customer_type: string;
  phone_primary: string;
  email: string;
  application_no: string;
  loan_amount: number;
  duration_months: number;
  status: string;
}

@Component({
  selector: 'app-customer-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './customer-detail.html',
  styleUrl: './customer-detail.css',
})
export class CustomerDetail implements OnInit {
  data: CustomerSuccessData | null = null;

  constructor(private router: Router) {}

  ngOnInit(): void {
    // Step 1: Try to get from history.state
    const state = history.state as CustomerSuccessData;
    
    if (state && state.customer_code) {
      this.data = state;
      console.log('✅ Data loaded successfully!', this.data);
      return;
    }
    
    // Step 2: Try sessionStorage as fallback
    const stored = sessionStorage.getItem('customerData');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed && parsed.customer_code) {
          this.data = parsed;
          console.log('✅ Data loaded from sessionStorage!', this.data);
          return;
        }
      } catch (e) {}
    }
    
    // Step 3: No data found - show error message in template
    console.error('❌ No customer data found!');
    // Don't redirect - let template show error
  }

  goToCustomerList(): void {
    this.router.navigate(['/staff/dashboard']);
  }

  addAnotherCustomer(): void {
    // Save data before navigating away
    if (this.data) {
      sessionStorage.setItem('customerData', JSON.stringify(this.data));
    }
    this.router.navigate(['/staff/customers/add']);
  }
}