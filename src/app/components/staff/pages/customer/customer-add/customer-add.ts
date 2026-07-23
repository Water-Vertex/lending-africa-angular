
// // src/app/components/staff/pages/customer/customer-add/customer-add.component.ts

// import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { Router } from '@angular/router';
// import {
//   FormBuilder,
//   FormGroup,
//   ReactiveFormsModule,
//   Validators,
//   FormsModule,
// } from '@angular/forms';

// import { CustomerByStaffService } from '../../../../../services/CustomerByStaff.service';
// import {
//   LoanProduct,
//   CustomerByStaffPayload,
//   CustomerDocumentRow,
//   DocumentType,
//   VerificationStatus,
// } from '../../../../../models/Customerbystaff.model';

// @Component({
//   selector: 'app-customer-add',
//   standalone: true,
//   imports: [CommonModule, ReactiveFormsModule, FormsModule],
//   templateUrl: './customer-add.html',
//   styleUrls: ['./customer-add.css'],
// })
// export class CustomerByStaff implements OnInit {
//   // Form state
//   form!: FormGroup;
//   isSubmitting = false;
//   successMessage = '';
//   errorMessages: string[] = [];

//   // Loan products
//   loanProducts: LoanProduct[] = [];
//   filteredLoanProducts: LoanProduct[] = [];
//   selectedProduct: LoanProduct | null = null;

//   // Document management
//   customerDocuments: Array<{
//     document_type: string;
//     file_path: string;
//     verification_status: string;
//     file?: File | null;
//   }> = [];

//   newDocument = {
//     document_type: 'other' as DocumentType,
//     file_path: '',
//     verification_status: 'pending' as VerificationStatus,
//   };

//   // 🆕 Success Modal state
//   showSuccessModal = false;
//   successData: {
//     customer_name: string;
//     customer_code: string;
//     customer_type: string;
//     phone_primary: string;
//     email: string;
//     application_no: string;
//     loan_amount: number;
//     duration_months: number;
//     status: string;
//   } | null = null;

//   // 🆕 STEP FORM STATE
//   currentStepIndex = 0;

//   // Fields belonging to each visual step (used only to validate that step before "Next")
//   private customerFields = [
//     'customer_type', 'first_name', 'last_name', 'middle_name', 'date_of_birth',
//     'gender', 'email', 'national_id', 'phone_primary', 'phone_secondary',
//     'occupation', 'monthly_income', 'country', 'state', 'city',
//     'local_government_area', 'address', 'status',
//   ];

//   private businessFields = [
//     'business_name', 'business_type', 'registration_number', 'tax_number',
//     'business_monthly_revenue', 'business_monthly_expense', 'business_address',
//     'business_city', 'business_state', 'business_local_government_area',
//   ];

//   private loanFields = [
//     'loan_product_id', 'loan_amount', 'duration_months', 'purpose',
//   ];

//   constructor(
//     private fb: FormBuilder,
//     private customerByStaffService: CustomerByStaffService,
//     private router: Router,
//     private cdr: ChangeDetectorRef
//   ) {}

//   ngOnInit(): void {
//     this.buildForm();
//     this.loadLoanProducts();

//     this.form.get('customer_type')?.valueChanges.subscribe(() => {
//       this.filterLoanProductsByType();
//       // agar customer_type badalne se steps ki tadaad kam ho jaye (sme->personal)
//       // to currentStepIndex ko range ke andar rakho
//       if (this.currentStepIndex >= this.steps.length) {
//         this.currentStepIndex = this.steps.length - 1;
//       }
//     });

//     this.form.get('loan_product_id')?.valueChanges.subscribe((id) => {
//       this.onLoanProductChange(id);
//     });
//   }

//   // ---------------------------------------------------------------
//   // Form setup
//   // ---------------------------------------------------------------
//   private buildForm(): void {
//     this.form = this.fb.group({
//       customer_type: ['personal', Validators.required],
//       first_name: ['', [Validators.required, Validators.maxLength(100)]],
//       last_name: ['', [Validators.required, Validators.maxLength(100)]],
//       middle_name: [''],
//       date_of_birth: [''],
//       gender: [''],
//       national_id: [''],
//       email: ['', Validators.email],
//       phone_primary: ['', Validators.required],
//       phone_secondary: [''],
//       occupation: [''],
//       monthly_income: [null],
//       country: ['Nigeria'],
//       state: [''],
//       city: [''],
//       local_government_area: [''],
//       address: [''],
//       status: ['active'],
//       business_name: [''],
//       business_type: [''],
//       registration_number: [''],
//       tax_number: [''],
//       business_monthly_revenue: [null],
//       business_monthly_expense: [null],
//       business_address: [''],
//       business_city: [''],
//       business_state: [''],
//       business_local_government_area: [''],
//       loan_product_id: [null, Validators.required],
//       loan_amount: [null, [Validators.required, Validators.min(0)]],
//       duration_months: [null, [Validators.required, Validators.min(1)]],
//       purpose: ['', Validators.required],
//     });
//   }

//   get isSme(): boolean {
//     return this.form.get('customer_type')?.value === 'sme';
//   }

//   // ---------------------------------------------------------------
//   // 🆕 STEP NAVIGATION
//   // ---------------------------------------------------------------
//   get steps(): { key: string; label: string }[] {
//     if (this.isSme) {
//       return [
//         { key: 'customer', label: 'Customer Information' },
//         { key: 'business', label: 'Business Information' },
//         { key: 'loan', label: 'Loan Application Information' },
//       ];
//     }
//     return [
//       { key: 'customer', label: 'Customer Information' },
//       { key: 'loan', label: 'Loan Application Information' },
//     ];
//   }

//   get isFirstStep(): boolean {
//     return this.currentStepIndex === 0;
//   }

//   get isLastStep(): boolean {
//     return this.currentStepIndex === this.steps.length - 1;
//   }

//   isCurrentStep(key: string): boolean {
//     return this.steps[this.currentStepIndex]?.key === key;
//   }

//   private getCurrentStepFields(): string[] {
//     const key = this.steps[this.currentStepIndex]?.key;
//     if (key === 'customer') return this.customerFields;
//     if (key === 'business') return this.businessFields;
//     return this.loanFields;
//   }

//   goToNextStep(): void {
//     const fields = this.getCurrentStepFields();
//     let valid = true;

//     fields.forEach((f) => {
//       const ctrl = this.form.get(f);
//       ctrl?.markAsTouched();
//       ctrl?.updateValueAndValidity({ onlySelf: true });
//       if (ctrl && ctrl.invalid) {
//         valid = false;
//       }
//     });

//     if (!valid) {
//       this.errorMessages = ['Please fill in all required fields correctly.'];
//       window.scrollTo({ top: 0, behavior: 'smooth' });
//       return;
//     }

//     this.errorMessages = [];
//     if (!this.isLastStep) {
//       this.currentStepIndex++;
//       window.scrollTo({ top: 0, behavior: 'smooth' });
//     }
//   }

//   goToPreviousStep(): void {
//     this.errorMessages = [];
//     if (!this.isFirstStep) {
//       this.currentStepIndex--;
//       window.scrollTo({ top: 0, behavior: 'smooth' });
//     }
//   }

//   // ---------------------------------------------------------------
//   // Loan products
//   // ---------------------------------------------------------------
//   private loadLoanProducts(): void {
//     this.customerByStaffService.getLoanProducts().subscribe({
//       next: (res) => {
//         this.loanProducts = res.data || [];
//         this.filterLoanProductsByType();
//       },
//       error: () => {
//         this.errorMessages = ['Unable to load loan products. Please refresh and try again.'];
//       },
//     });
//   }

//   private filterLoanProductsByType(): void {
//     const type = this.form.get('customer_type')?.value;
//     this.filteredLoanProducts = this.loanProducts.filter((p) => p.loan_type === type);

//     const currentId = this.form.get('loan_product_id')?.value;
//     const stillValid = this.filteredLoanProducts.some((p) => p.id === currentId);
//     if (!stillValid) {
//       this.form.get('loan_product_id')?.setValue(null, { emitEvent: false });
//       this.selectedProduct = null;
//     }
//   }

//   private onLoanProductChange(id: number | null): void {
//     this.selectedProduct = this.filteredLoanProducts.find((p) => p.id === id) || null;

//     if (this.selectedProduct) {
//       const amountCtrl = this.form.get('loan_amount');
//       amountCtrl?.setValidators([
//         Validators.required,
//         Validators.min(this.selectedProduct.minimum_amount),
//         Validators.max(this.selectedProduct.maximum_amount),
//       ]);
//       amountCtrl?.updateValueAndValidity();

//       const durationCtrl = this.form.get('duration_months');
//       if (!durationCtrl?.value && this.selectedProduct.duration_months) {
//         durationCtrl?.setValue(this.selectedProduct.duration_months);
//       }
//     }
//   }

//   // ---------------------------------------------------------------
//   // Document management
//   // ---------------------------------------------------------------
//   addDocument(): void {
//     if (!this.newDocument.file_path) {
//       alert('Please select a file first.');
//       return;
//     }

//     this.customerDocuments.push({
//       document_type: this.newDocument.document_type,
//       file_path: this.newDocument.file_path,
//       verification_status: this.newDocument.verification_status,
//       file: null,
//     });

//     this.newDocument = {
//       document_type: 'other',
//       file_path: '',
//       verification_status: 'pending',
//     };
//   }

//   removeDocument(index: number): void {
//     this.customerDocuments.splice(index, 1);
//   }

//   onFileSelected(event: any): void {
//     const file = event.target.files[0];
//     if (file) {
//       this.newDocument.file_path = `/uploads/${file.name}`;
//     }
//   }

//   getDocumentTypeLabel(type: string): string {
//     const labels: Record<string, string> = {
//       national_id: 'National ID',
//       passport: 'Passport',
//       driver_license: 'Driver License',
//       other: 'Other',
//     };
//     return labels[type] || type;
//   }

//   getVerificationStatusLabel(status: string): string {
//     const labels: Record<string, string> = {
//       pending: 'Pending',
//       verified: 'Verified',
//       rejected: 'Rejected',
//     };
//     return labels[status] || status;
//   }

//   // ---------------------------------------------------------------
//   // Submit
//   // ---------------------------------------------------------------
//   onSubmit(): void {
//     // 🆕 safety guard: agar kisi wajah se (jese Enter key press) form submit
//     // trigger ho jaye aur hum last step pe na hon, to submit mat karo
//     if (!this.isLastStep) {
//       this.goToNextStep();
//       return;
//     }

//     this.errorMessages = [];
//     this.successMessage = '';

//     if (this.form.invalid) {
//       this.form.markAllAsTouched();
//       this.errorMessages = ['Please fill in all required fields correctly.'];
//       window.scrollTo({ top: 0, behavior: 'smooth' });
//       return;
//     }

//     const raw = this.form.value;

//     const documentRows: CustomerDocumentRow[] = this.customerDocuments.map((doc) => ({
//       document_type: doc.document_type as DocumentType,
//       file_path: doc.file_path,
//       file: doc.file || null,
//       verification_status: doc.verification_status as VerificationStatus,
//     }));

//     const payload: CustomerByStaffPayload = {
//       ...raw,
//       documents: documentRows,
//     };

//     this.isSubmitting = true;

//     this.customerByStaffService.createCustomer(payload).subscribe({
//       next: (res) => {
//         this.isSubmitting = false;

//         const customer = res?.data?.customer;
//         const loanApp = res?.data?.loan_application;

//         this.successData = {
//           customer_name: customer
//             ? `${customer.first_name} ${customer.last_name}`
//             : `${raw.first_name} ${raw.last_name}`,
//           customer_code: customer?.customer_code || '-',
//           customer_type: customer?.customer_type || raw.customer_type,
//           phone_primary: customer?.phone_primary || raw.phone_primary,
//           email: customer?.email || raw.email || '-',
//           application_no: loanApp?.application_no || '-',
//           loan_amount: loanApp?.loan_amount ?? raw.loan_amount,
//           duration_months: loanApp?.duration_months ?? raw.duration_months,
//           status: loanApp?.status || 'submitted',
//         };

//         this.showSuccessModal = true;
//         this.cdr.detectChanges();
//         window.scrollTo({ top: 0, behavior: 'smooth' });
//       },
//       error: (err) => {
//         this.isSubmitting = false;
//         const errors = err?.error?.errors;
//         if (errors) {
//           this.errorMessages = Object.values(errors).flat() as string[];
//         } else {
//           this.errorMessages = [err?.error?.message || 'Failed to create customer. Please try again.'];
//         }
//         window.scrollTo({ top: 0, behavior: 'smooth' });
//       },
//     });
//   }

//   closeSuccessModal(): void {
//     this.showSuccessModal = false;
//     this.successData = null;
//     this.customerDocuments = [];
//     this.currentStepIndex = 0; // 🆕 stepper ko wapis step 1 pe reset karo
//     this.form.reset({
//       customer_type: 'personal',
//       country: 'Nigeria',
//       status: 'active',
//     });
//   }

//   goToCustomerList(): void {
//     this.showSuccessModal = false;
//     this.router.navigate(['customers/add']);
//   }

//   cancel(): void {
//     this.router.navigate(['/staff/dashboard']);
//   }
// }



// src/app/components/staff/pages/customer/customer-add/customer-add.component.ts

import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
  FormsModule,
} from '@angular/forms';

import { CustomerByStaffService } from '../../../../../services/CustomerByStaff.service';
import {
  LoanProduct,
  CustomerByStaffPayload,
  CustomerDocumentRow,
  DocumentType,
  VerificationStatus,
} from '../../../../../models/Customerbystaff.model';

@Component({
  selector: 'app-customer-add',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './customer-add.html',
  styleUrls: ['./customer-add.css'],
})
export class CustomerByStaff implements OnInit {
  // Form state
  form!: FormGroup;
  isSubmitting = false;
  successMessage = '';
  errorMessages: string[] = [];

  // Loan products
  loanProducts: LoanProduct[] = [];
  filteredLoanProducts: LoanProduct[] = [];
  selectedProduct: LoanProduct | null = null;

  // Document management
  customerDocuments: Array<{
    document_type: string;
    file_path: string;
    verification_status: string;
    file?: File | null;
  }> = [];

  newDocument = {
    document_type: 'other' as DocumentType,
    file_path: '',
    verification_status: 'pending' as VerificationStatus,
  };

  // 🆕 Success Modal state
  showSuccessModal = false;
  successData: {
    customer_name: string;
    customer_code: string;
    customer_type: string;
    phone_primary: string;
    email: string;
    application_no: string;
    loan_amount: number;
    duration_months: number;
    status: string;
  } | null = null;

  // 🆕 STEP FORM STATE
  currentStepIndex = 0;

  // Fields belonging to each visual step (used only to validate that step before "Next")
  private customerFields = [
    'customer_type', 'first_name', 'last_name', 'middle_name', 'date_of_birth',
    'gender', 'email', 'national_id', 'phone_primary', 'phone_secondary',
    'occupation', 'monthly_income', 'country', 'state', 'city',
    'local_government_area', 'address', 'status',
  ];

  private businessFields = [
    'business_name', 'business_type', 'registration_number', 'tax_number',
    'business_monthly_revenue', 'business_monthly_expense', 'business_address',
    'business_city', 'business_state', 'business_local_government_area',
  ];

  private loanFields = [
    'loan_product_id', 'loan_amount', 'duration_months', 'purpose',
  ];

  constructor(
    private fb: FormBuilder,
    private customerByStaffService: CustomerByStaffService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.buildForm();
    this.loadLoanProducts();

    this.form.get('customer_type')?.valueChanges.subscribe(() => {
      this.filterLoanProductsByType();
      // agar customer_type badalne se steps ki tadaad kam ho jaye (sme->personal)
      // to currentStepIndex ko range ke andar rakho
      if (this.currentStepIndex >= this.steps.length) {
        this.currentStepIndex = this.steps.length - 1;
      }
    });

    this.form.get('loan_product_id')?.valueChanges.subscribe((id) => {
      this.onLoanProductChange(id);
    });
  }

  // ---------------------------------------------------------------
  // Form setup
  // ---------------------------------------------------------------
  private buildForm(): void {
    this.form = this.fb.group({
      customer_type: ['personal', Validators.required],
      first_name: ['', [Validators.required, Validators.maxLength(100)]],
      last_name: ['', [Validators.required, Validators.maxLength(100)]],
      middle_name: [''],
      date_of_birth: [''],
      gender: [''],
      national_id: [''],
      email: ['', Validators.email],
      phone_primary: ['', Validators.required],
      phone_secondary: [''],
      occupation: [''],
      monthly_income: [null],
      country: ['Nigeria'],
      state: [''],
      city: [''],
      local_government_area: [''],
      address: [''],
      status: ['active'],
      business_name: [''],
      business_type: [''],
      registration_number: [''],
      tax_number: [''],
      business_monthly_revenue: [null],
      business_monthly_expense: [null],
      business_address: [''],
      business_city: [''],
      business_state: [''],
      business_local_government_area: [''],
      loan_product_id: [null, Validators.required],
      loan_amount: [null, [Validators.required, Validators.min(0)]],
      duration_months: [null, [Validators.required, Validators.min(1)]],
      purpose: ['', Validators.required],
    });
  }

  get isSme(): boolean {
    return this.form.get('customer_type')?.value === 'sme';
  }

  // ---------------------------------------------------------------
  // 🆕 STEP NAVIGATION
  // ---------------------------------------------------------------
  get steps(): { key: string; label: string }[] {
    if (this.isSme) {
      return [
        { key: 'customer', label: 'Customer Information' },
        { key: 'business', label: 'Business Information' },
        { key: 'loan', label: 'Loan Application Information' },
      ];
    }
    return [
      { key: 'customer', label: 'Customer Information' },
      { key: 'loan', label: 'Loan Application Information' },
    ];
  }

  get isFirstStep(): boolean {
    return this.currentStepIndex === 0;
  }

  get isLastStep(): boolean {
    return this.currentStepIndex === this.steps.length - 1;
  }

  isCurrentStep(key: string): boolean {
    return this.steps[this.currentStepIndex]?.key === key;
  }

  private getCurrentStepFields(): string[] {
    const key = this.steps[this.currentStepIndex]?.key;
    if (key === 'customer') return this.customerFields;
    if (key === 'business') return this.businessFields;
    return this.loanFields;
  }

  // 🆕 Returns true when a control is invalid AND the user has already
  // interacted with it (touched) or tried to submit/advance (dirty).
  // Used purely to decide whether to show the red border + message.
  isFieldInvalid(field: string): boolean {
    const ctrl = this.form.get(field);
    return !!ctrl && ctrl.invalid && (ctrl.touched || ctrl.dirty);
  }

  goToNextStep(): void {
    const fields = this.getCurrentStepFields();
    let valid = true;

    fields.forEach((f) => {
      const ctrl = this.form.get(f);
      ctrl?.markAsTouched();
      ctrl?.updateValueAndValidity({ onlySelf: true });
      if (ctrl && ctrl.invalid) {
        valid = false;
      }
    });

    if (!valid) {
      this.errorMessages = ['Please fill in all required fields correctly.'];
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    this.errorMessages = [];
    if (!this.isLastStep) {
      this.currentStepIndex++;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  goToPreviousStep(): void {
    this.errorMessages = [];
    if (!this.isFirstStep) {
      this.currentStepIndex--;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  // ---------------------------------------------------------------
  // Loan products
  // ---------------------------------------------------------------
  private loadLoanProducts(): void {
    this.customerByStaffService.getLoanProducts().subscribe({
      next: (res) => {
        this.loanProducts = res.data || [];
        this.filterLoanProductsByType();
      },
      error: () => {
        this.errorMessages = ['Unable to load loan products. Please refresh and try again.'];
      },
    });
  }

  private filterLoanProductsByType(): void {
    const type = this.form.get('customer_type')?.value;
    this.filteredLoanProducts = this.loanProducts.filter((p) => p.loan_type === type);

    const currentId = this.form.get('loan_product_id')?.value;
    const stillValid = this.filteredLoanProducts.some((p) => p.id === currentId);
    if (!stillValid) {
      this.form.get('loan_product_id')?.setValue(null, { emitEvent: false });
      this.selectedProduct = null;
    }
  }

  private onLoanProductChange(id: number | null): void {
    this.selectedProduct = this.filteredLoanProducts.find((p) => p.id === id) || null;

    if (this.selectedProduct) {
      const amountCtrl = this.form.get('loan_amount');
      amountCtrl?.setValidators([
        Validators.required,
        Validators.min(this.selectedProduct.minimum_amount),
        Validators.max(this.selectedProduct.maximum_amount),
      ]);
      amountCtrl?.updateValueAndValidity();

      const durationCtrl = this.form.get('duration_months');
      if (!durationCtrl?.value && this.selectedProduct.duration_months) {
        durationCtrl?.setValue(this.selectedProduct.duration_months);
      }
    }
  }

  // ---------------------------------------------------------------
  // Document management
  // ---------------------------------------------------------------
  addDocument(): void {
    if (!this.newDocument.file_path) {
      alert('Please select a file first.');
      return;
    }

    this.customerDocuments.push({
      document_type: this.newDocument.document_type,
      file_path: this.newDocument.file_path,
      verification_status: this.newDocument.verification_status,
      file: null,
    });

    this.newDocument = {
      document_type: 'other',
      file_path: '',
      verification_status: 'pending',
    };
  }

  removeDocument(index: number): void {
    this.customerDocuments.splice(index, 1);
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.newDocument.file_path = `/uploads/${file.name}`;
    }
  }

  getDocumentTypeLabel(type: string): string {
    const labels: Record<string, string> = {
      national_id: 'National ID',
      passport: 'Passport',
      driver_license: 'Driver License',
      other: 'Other',
    };
    return labels[type] || type;
  }

  getVerificationStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      pending: 'Pending',
      verified: 'Verified',
      rejected: 'Rejected',
    };
    return labels[status] || status;
  }

  // ---------------------------------------------------------------
  // Submit
  // ---------------------------------------------------------------
  onSubmit(): void {
    // 🆕 safety guard: agar kisi wajah se (jese Enter key press) form submit
    // trigger ho jaye aur hum last step pe na hon, to submit mat karo
    if (!this.isLastStep) {
      this.goToNextStep();
      return;
    }

    this.errorMessages = [];
    this.successMessage = '';

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.errorMessages = ['Please fill in all required fields correctly.'];
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const raw = this.form.value;

    const documentRows: CustomerDocumentRow[] = this.customerDocuments.map((doc) => ({
      document_type: doc.document_type as DocumentType,
      file_path: doc.file_path,
      file: doc.file || null,
      verification_status: doc.verification_status as VerificationStatus,
    }));

    const payload: CustomerByStaffPayload = {
      ...raw,
      documents: documentRows,
    };

    this.isSubmitting = true;

    this.customerByStaffService.createCustomer(payload).subscribe({
      next: (res) => {
        this.isSubmitting = false;

        const customer = res?.data?.customer;
        const loanApp = res?.data?.loan_application;

        this.successData = {
          customer_name: customer
            ? `${customer.first_name} ${customer.last_name}`
            : `${raw.first_name} ${raw.last_name}`,
          customer_code: customer?.customer_code || '-',
          customer_type: customer?.customer_type || raw.customer_type,
          phone_primary: customer?.phone_primary || raw.phone_primary,
          email: customer?.email || raw.email || '-',
          application_no: loanApp?.application_no || '-',
          loan_amount: loanApp?.loan_amount ?? raw.loan_amount,
          duration_months: loanApp?.duration_months ?? raw.duration_months,
          status: loanApp?.status || 'submitted',
        };

        this.showSuccessModal = true;
        this.cdr.detectChanges();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
      error: (err) => {
        this.isSubmitting = false;
        const errors = err?.error?.errors;
        if (errors) {
          this.errorMessages = Object.values(errors).flat() as string[];
        } else {
          this.errorMessages = [err?.error?.message || 'Failed to create customer. Please try again.'];
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
    });
  }

  closeSuccessModal(): void {
    this.showSuccessModal = false;
    this.successData = null;
    this.customerDocuments = [];
    this.currentStepIndex = 0; // 🆕 stepper ko wapis step 1 pe reset karo
    this.form.reset({
      customer_type: 'personal',
      country: 'Nigeria',
      status: 'active',
    });
  }

  goToCustomerList(): void {
    this.showSuccessModal = false;
    this.router.navigate(['customers/add']);
  }

  cancel(): void {
    this.router.navigate(['customers/add']);
  }
}