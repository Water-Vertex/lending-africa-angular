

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
// import { debounceTime, distinctUntilChanged, switchMap, catchError, of } from 'rxjs';

// import { CustomerByStaffService } from '../../../../../services/CustomerByStaff.service';
// import {
//   LoanProduct,
//   Bank,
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
//   form!: FormGroup;
//   isSubmitting = false;
//   successMessage = '';
//   errorMessages: string[] = [];

//   checkingEmail = false;

//   loanProducts: LoanProduct[] = [];
//   filteredLoanProducts: LoanProduct[] = [];
//   selectedProduct: LoanProduct | null = null;

//   // 🆕 Banks
//   banks: Bank[] = [];

//   // 🆕 Co-signer file uploads
//   cosignerEvidenceFile: File | null = null;
//   cosignerPhotoIdFile: File | null = null;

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

//   currentStepIndex = 0;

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

//   // 🆕 Bank Details fields
//   private bankFields = ['bank_id', 'account_name', 'account_number'];

//   // 🆕 Co-signer fields
//   private cosignerFields = [
//     'cosigner_first_name', 'cosigner_last_name', 'cosigner_middle_name',
//     'cosigner_date_of_birth', 'cosigner_occupation', 'cosigner_email',
//     'cosigner_phone_primary', 'cosigner_phone_secondary', 'cosigner_address',
//     'cosigner_city', 'cosigner_state', 'cosigner_country', 'cosigner_bvn',
//     'cosigner_relationship',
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
//     this.loadBanks();

//     this.form.get('customer_type')?.valueChanges.subscribe(() => {
//       this.filterLoanProductsByType();
//       if (this.currentStepIndex >= this.steps.length) {
//         this.currentStepIndex = this.steps.length - 1;
//       }
//     });

//     this.form.get('loan_product_id')?.valueChanges.subscribe((id) => {
//       this.onLoanProductChange(id);
//     });

//     this.form.get('email')?.valueChanges
//       .pipe(
//         debounceTime(500),
//         distinctUntilChanged(),
//         switchMap((email) => {
//           if (!email || email.length < 3 || !this.isValidEmail(email)) {
//             this.clearEmailError();
//             this.checkingEmail = false;
//             return of(null);
//           }
//           this.checkingEmail = true;
//           this.cdr.detectChanges();

//           return this.customerByStaffService.checkEmailExists(email).pipe(
//             catchError(() => {
//               this.checkingEmail = false;
//               this.cdr.detectChanges();
//               return of(null);
//             })
//           );
//         })
//       )
//       .subscribe((response) => {
//         this.checkingEmail = false;

//         if (response && response.exists === true) {
//           const emailCtrl = this.form.get('email');
//           emailCtrl?.setErrors({
//             ...emailCtrl?.errors,
//             emailExists: true
//           });
//           emailCtrl?.markAsDirty();
//         } else if (response && response.exists === false) {
//           this.clearEmailError();
//         }

//         this.cdr.detectChanges();
//       });
//   }

//   private isValidEmail(email: string): boolean {
//     const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
//     return emailRegex.test(email);
//   }

//   private clearEmailError(): void {
//     const emailCtrl = this.form.get('email');
//     if (emailCtrl?.errors?.['emailExists']) {
//       const { emailExists, ...rest } = emailCtrl.errors;
//       emailCtrl.setErrors(Object.keys(rest).length ? rest : null);
//     }
//   }

//   checkEmailExists(): void {
//     const email = this.form.get('email')?.value;
//     if (!email || email.length < 3 || !this.isValidEmail(email)) {
//       return;
//     }

//     if (!this.form.get('email')?.errors?.['emailExists']) {
//       this.checkingEmail = true;
//       this.cdr.detectChanges();

//       this.customerByStaffService.checkEmailExists(email).subscribe({
//         next: (response) => {
//           this.checkingEmail = false;
//           if (response && response.exists === true) {
//             const emailCtrl = this.form.get('email');
//             emailCtrl?.setErrors({
//               ...emailCtrl?.errors,
//               emailExists: true
//             });
//             emailCtrl?.markAsDirty();
//           }
//           this.cdr.detectChanges();
//         },
//         error: () => {
//           this.checkingEmail = false;
//           this.cdr.detectChanges();
//         }
//       });
//     }
//   }

//   private buildForm(): void {
//     this.form = this.fb.group({
//       customer_type: ['personal', Validators.required],
//       first_name: ['', [Validators.required, Validators.maxLength(100)]],
//       last_name: ['', [Validators.required, Validators.maxLength(100)]],
//       middle_name: [''],
//       date_of_birth: [''],
//       gender: [''],
//       national_id: [''],
//       email: ['', [Validators.email]],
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

//       // 🆕 Bank Details
//       bank_id: [null, Validators.required],
//       account_name: ['', Validators.required],
//       account_number: ['', Validators.required],

//       // 🆕 Co-signer
//       cosigner_first_name: ['', Validators.required],
//       cosigner_last_name: ['', Validators.required],
//       cosigner_middle_name: [''],
//       cosigner_date_of_birth: [''],
//       cosigner_occupation: [''],
//       cosigner_email: ['', Validators.email],
//       cosigner_phone_primary: ['', Validators.required],
//       cosigner_phone_secondary: [''],
//       cosigner_address: [''],
//       cosigner_city: [''],
//       cosigner_state: [''],
//       cosigner_country: ['Nigeria'],
//       cosigner_bvn: [''],
//       cosigner_relationship: [''],

//       loan_product_id: [null, Validators.required],
//       loan_amount: [null, [Validators.required, Validators.min(0)]],
//       duration_months: [null, [Validators.required, Validators.min(1)]],
//       purpose: ['', Validators.required],
//     });
//   }

//   get isSme(): boolean {
//     return this.form.get('customer_type')?.value === 'sme';
//   }

//   get steps(): { key: string; label: string }[] {
//     const base = [{ key: 'customer', label: 'Customer Information' }];

//     if (this.isSme) {
//       base.push({ key: 'business', label: 'Business Information' });
//     }

//     base.push(
//       { key: 'bank', label: 'Bank Details' },
//       { key: 'cosigner', label: 'Co-signer' },
//       { key: 'loan', label: 'Loan Application Information' },
//     );

//     return base;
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
//     if (key === 'bank') return this.bankFields;
//     if (key === 'cosigner') return this.cosignerFields;
//     return this.loanFields;
//   }

//   isFieldInvalid(field: string): boolean {
//     const ctrl = this.form.get(field);
//     return !!ctrl && ctrl.invalid && (ctrl.touched || ctrl.dirty);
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

//   // 🆕
//   private loadBanks(): void {
//     this.customerByStaffService.getBanks().subscribe({
//       next: (res) => {
//         this.banks = res.data || [];
//       },
//       error: () => {
//         this.errorMessages = ['Unable to load banks. Please refresh and try again.'];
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

//   // 🆕 Co-signer file selection
//   onCosignerEvidenceSelected(event: any): void {
//     const file = event.target.files[0];
//     if (file) {
//       this.cosignerEvidenceFile = file;
//     }
//   }

//   onCosignerPhotoIdSelected(event: any): void {
//     const file = event.target.files[0];
//     if (file) {
//       this.cosignerPhotoIdFile = file;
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

//   onSubmit(): void {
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
//       cosigner_evidence_of_occupation: this.cosignerEvidenceFile,
//       cosigner_photo_id: this.cosignerPhotoIdFile,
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

//         const errorMessage = err?.error?.message || '';
//         const errorErrors = err?.error?.errors;

//         if (errorMessage && errorMessage.toLowerCase().includes('email already exists')) {
//           const emailCtrl = this.form.get('email');
//           emailCtrl?.setErrors({
//             ...emailCtrl?.errors,
//             emailExists: true
//           });
//           emailCtrl?.markAsTouched();

//           this.errorMessages = ['The email address you entered is already registered. Please use a different email address.'];

//           const emailElement = document.querySelector('input[formcontrolname="email"]');
//           if (emailElement) {
//             emailElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
//             (emailElement as HTMLElement).focus();
//           }
//         } else if (errorErrors) {
//           this.errorMessages = Object.values(errorErrors).flat() as string[];
//         } else {
//           this.errorMessages = [errorMessage || 'Failed to create customer. Please try again.'];
//         }

//         window.scrollTo({ top: 0, behavior: 'smooth' });
//       },
//     });
//   }

//   closeSuccessModal(): void {
//     this.showSuccessModal = false;
//     this.successData = null;
//     this.customerDocuments = [];
//     this.cosignerEvidenceFile = null;
//     this.cosignerPhotoIdFile = null;
//     this.currentStepIndex = 0;
//     this.form.reset({
//       customer_type: 'personal',
//       country: 'Nigeria',
//       cosigner_country: 'Nigeria',
//       status: 'active',
//     });
//   }

//   goToCustomerList(): void {
//     this.showSuccessModal = false;
//     this.router.navigate(['/staff/customers']);
//   }

//   cancel(): void {
//     this.router.navigate(['/staff/customers']);
//   }
// }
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
import { debounceTime, distinctUntilChanged, switchMap, catchError, of } from 'rxjs';

import { CustomerByStaffService } from '../../../../../services/CustomerByStaff.service';
import {
  LoanProduct,
  Bank,
  CustomerByStaffPayload,
  CustomerDocumentRow,
  DocumentType,
  VerificationStatus,
} from '../../../../../models/Customerbystaff.model';

// ✅ FILE SIZE CONSTANTS
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB in bytes
const MAX_FILE_SIZE_MB = 5;

@Component({
  selector: 'app-customer-add',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './customer-add.html',
  styleUrls: ['./customer-add.css'],
})
export class CustomerByStaff implements OnInit {
  form!: FormGroup;
  isSubmitting = false;
  successMessage = '';
  errorMessages: string[] = [];

  checkingEmail = false;

  loanProducts: LoanProduct[] = [];
  filteredLoanProducts: LoanProduct[] = [];
  selectedProduct: LoanProduct | null = null;

  banks: Bank[] = [];

  cosignerEvidenceFile: File | null = null;
  cosignerPhotoIdFile: File | null = null;

  // ✅ File size error tracking
  fileSizeErrors: { [key: string]: string } = {};
  documentFileError: string = '';
  MAX_FILE_SIZE_MB = MAX_FILE_SIZE_MB;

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

  currentStepIndex = 0;

  // ✅ Track which fields have been validated/touched
  private validatedFields: Set<string> = new Set();

  // ✅ ALL FIELDS for each step - sab fields validate hongi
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

  private bankFields = ['bank_id', 'account_name', 'account_number'];

  private cosignerFields = [
    'cosigner_first_name', 'cosigner_last_name', 'cosigner_middle_name',
    'cosigner_date_of_birth', 'cosigner_occupation', 'cosigner_email',
    'cosigner_phone_primary', 'cosigner_phone_secondary', 'cosigner_address',
    'cosigner_city', 'cosigner_state', 'cosigner_country', 'cosigner_bvn',
    'cosigner_relationship',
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
    this.loadBanks();

    this.form.get('customer_type')?.valueChanges.subscribe(() => {
      this.filterLoanProductsByType();
      if (this.currentStepIndex >= this.steps.length) {
        this.currentStepIndex = this.steps.length - 1;
      }
    });

    this.form.get('loan_product_id')?.valueChanges.subscribe((id) => {
      this.onLoanProductChange(id);
    });

    this.form.get('email')?.valueChanges
      .pipe(
        debounceTime(500),
        distinctUntilChanged(),
        switchMap((email) => {
          if (!email || email.length < 3 || !this.isValidEmail(email)) {
            this.clearEmailError();
            this.checkingEmail = false;
            return of(null);
          }
          this.checkingEmail = true;
          this.cdr.detectChanges();

          return this.customerByStaffService.checkEmailExists(email).pipe(
            catchError(() => {
              this.checkingEmail = false;
              this.cdr.detectChanges();
              return of(null);
            })
          );
        })
      )
      .subscribe((response) => {
        this.checkingEmail = false;

        if (response && response.exists === true) {
          const emailCtrl = this.form.get('email');
          emailCtrl?.setErrors({
            ...emailCtrl?.errors,
            emailExists: true
          });
          emailCtrl?.markAsDirty();
          this.validatedFields.add('email');
        } else if (response && response.exists === false) {
          this.clearEmailError();
        }

        this.cdr.detectChanges();
      });

    // ✅ Clear validation when user types in any field
    Object.keys(this.form.controls).forEach(key => {
      this.form.get(key)?.valueChanges.subscribe(() => {
        this.validatedFields.delete(key);
        // Clear error messages when user starts typing
        if (this.errorMessages.length > 0) {
          this.errorMessages = [];
        }
      });
    });
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
  }

  private clearEmailError(): void {
    const emailCtrl = this.form.get('email');
    if (emailCtrl?.errors?.['emailExists']) {
      const { emailExists, ...rest } = emailCtrl.errors;
      emailCtrl.setErrors(Object.keys(rest).length ? rest : null);
    }
  }

  checkEmailExists(): void {
    const email = this.form.get('email')?.value;
    if (!email || email.length < 3 || !this.isValidEmail(email)) {
      return;
    }

    if (!this.form.get('email')?.errors?.['emailExists']) {
      this.checkingEmail = true;
      this.cdr.detectChanges();

      this.customerByStaffService.checkEmailExists(email).subscribe({
        next: (response) => {
          this.checkingEmail = false;
          if (response && response.exists === true) {
            const emailCtrl = this.form.get('email');
            emailCtrl?.setErrors({
              ...emailCtrl?.errors,
              emailExists: true
            });
            emailCtrl?.markAsDirty();
            this.validatedFields.add('email');
          }
          this.cdr.detectChanges();
        },
        error: () => {
          this.checkingEmail = false;
          this.cdr.detectChanges();
        }
      });
    }
  }

  private buildForm(): void {
    this.form = this.fb.group({
      // ✅ CUSTOMER FIELDS - sab required
      customer_type: ['', Validators.required],
      first_name: ['', Validators.required],
      last_name: ['', Validators.required],
      middle_name: [''],
      date_of_birth: ['', Validators.required],
      gender: ['', Validators.required],
      national_id: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone_primary: ['', Validators.required],
      phone_secondary: [''],
      occupation: ['', Validators.required],
      monthly_income: [null, Validators.required],
      country: ['', Validators.required],
      state: ['', Validators.required],
      city: ['', Validators.required],
      local_government_area: ['', Validators.required],
      address: ['', Validators.required],
      status: ['', Validators.required],

      // ✅ BUSINESS FIELDS - sab required for SME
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

      // ✅ BANK FIELDS - sab required
      bank_id: [null, Validators.required],
      account_name: ['', Validators.required],
      account_number: ['', Validators.required],

      // ✅ CO-SIGNER FIELDS - sab required
      cosigner_first_name: ['', Validators.required],
      cosigner_last_name: ['', Validators.required],
      cosigner_middle_name: [''],
      cosigner_date_of_birth: [''],
      cosigner_occupation: [''],
      cosigner_email: ['', Validators.email],
      cosigner_phone_primary: ['', Validators.required],
      cosigner_phone_secondary: [''],
      cosigner_address: [''],
      cosigner_city: [''],
      cosigner_state: [''],
      cosigner_country: [''],
      cosigner_bvn: [''],
      cosigner_relationship: [''],

      // ✅ LOAN FIELDS - sab required
      loan_product_id: [null, Validators.required],
      loan_amount: [null, Validators.required],
      duration_months: [null, Validators.required],
      purpose: ['', Validators.required],
    });

    // ✅ Business validators update on customer type change
    this.updateBusinessValidators();
    this.form.get('customer_type')?.valueChanges.subscribe(() => {
      this.updateBusinessValidators();
    });

    // ✅ Co-signer validators - sirf required fields ke liye
    this.updateCosignerValidators();
  }

  /**
   * ✅ Business validators - SME ke liye sab fields required
   */
  private updateBusinessValidators(): void {
    const isSme = this.form.get('customer_type')?.value === 'sme';
    const businessFields = [
      'business_name', 'business_type', 'registration_number', 'tax_number',
      'business_monthly_revenue', 'business_monthly_expense', 'business_address',
      'business_city', 'business_state', 'business_local_government_area'
    ];

    businessFields.forEach(field => {
      const ctrl = this.form.get(field);
      if (ctrl) {
        if (isSme) {
          ctrl.setValidators([Validators.required]);
        } else {
          ctrl.clearValidators();
        }
        ctrl.updateValueAndValidity();
      }
    });
  }

  /**
   * ✅ Co-signer validators - sirf required fields ke liye
   */
  private updateCosignerValidators(): void {
    // Sirf yeh fields required hain co-signer mein
    const requiredFields = [
      'cosigner_first_name', 'cosigner_last_name', 'cosigner_phone_primary'
    ];

    // Baqi fields optional hain
    const optionalFields = [
      'cosigner_middle_name', 'cosigner_date_of_birth', 'cosigner_occupation',
      'cosigner_email', 'cosigner_phone_secondary', 'cosigner_address',
      'cosigner_city', 'cosigner_state', 'cosigner_country', 'cosigner_bvn',
      'cosigner_relationship'
    ];

    requiredFields.forEach(field => {
      const ctrl = this.form.get(field);
      if (ctrl) {
        ctrl.setValidators([Validators.required]);
        ctrl.updateValueAndValidity();
      }
    });

    optionalFields.forEach(field => {
      const ctrl = this.form.get(field);
      if (ctrl) {
        ctrl.clearValidators();
        ctrl.updateValueAndValidity();
      }
    });
  }

  get isSme(): boolean {
    return this.form.get('customer_type')?.value === 'sme';
  }

  get steps(): { key: string; label: string }[] {
    const base = [{ key: 'customer', label: 'Customer Information' }];

    if (this.isSme) {
      base.push({ key: 'business', label: 'Business Information' });
    }

    base.push(
      { key: 'bank', label: 'Bank Details' },
      { key: 'cosigner', label: 'Co-signer' },
      { key: 'loan', label: 'Loan Application Information' },
    );

    return base;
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
    if (key === 'bank') return this.bankFields;
    if (key === 'cosigner') return this.cosignerFields;
    return this.loanFields;
  }

  /**
   * ✅ Field invalid check - Error sirf tab dikhega jab field validated ho
   */
  isFieldInvalid(field: string): boolean {
    const ctrl = this.form.get(field);
    if (!ctrl) return false;
    
    // ✅ Error sirf tab dikhao jab:
    // 1. Field touched ho
    // 2. Field dirty ho
    // 3. Field validatedFields set mein ho (Next button se)
    const shouldValidate = ctrl.touched || ctrl.dirty || this.validatedFields.has(field);
    
    return ctrl.invalid && shouldValidate;
  }

  /**
   * ✅ SCROLL TO TOP HELPER
   */
  private scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 100);
  }

  /**
   * ✅ Go to next step - validate ALL fields in current step
   */
  goToNextStep(): void {
    const fields = this.getCurrentStepFields();
    let hasError = false;

    // ✅ Mark all fields as touched and add to validatedFields
    fields.forEach((f) => {
      const ctrl = this.form.get(f);
      if (ctrl) {
        ctrl.markAsTouched();
        this.validatedFields.add(f);
        ctrl.updateValueAndValidity({ onlySelf: true });
      }
    });

    // ✅ Check if any field is invalid
    fields.forEach((f) => {
      const ctrl = this.form.get(f);
      if (ctrl && ctrl.invalid) {
        hasError = true;
      }
    });

    if (hasError) {
      this.errorMessages = ['Please fill in all required fields correctly.'];
      this.scrollToTop();
      return;
    }

    this.errorMessages = [];
    if (!this.isLastStep) {
      this.currentStepIndex++;
      this.scrollToTop();
    }
  }

  goToPreviousStep(): void {
    this.errorMessages = [];
    if (!this.isFirstStep) {
      this.currentStepIndex--;
      this.scrollToTop();
    }
  }

  private loadLoanProducts(): void {
    this.customerByStaffService.getLoanProducts().subscribe({
      next: (res) => {
        this.loanProducts = res.data || [];
        this.filterLoanProductsByType();
      },
      error: () => {
        this.errorMessages = ['Unable to load loan products. Please refresh and try again.'];
        this.scrollToTop();
      },
    });
  }

  private loadBanks(): void {
    this.customerByStaffService.getBanks().subscribe({
      next: (res) => {
        this.banks = res.data || [];
      },
      error: () => {
        this.errorMessages = ['Unable to load banks. Please refresh and try again.'];
        this.scrollToTop();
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

  addDocument(): void {
    if (!this.newDocument.file_path) {
      alert('Please select a file first.');
      return;
    }

    // ✅ Clear document file error
    this.documentFileError = '';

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

  /**
   * ✅ Validate file size
   */
  private validateFileSize(file: File): boolean {
    if (file.size > MAX_FILE_SIZE) {
      return false;
    }
    return true;
  }

  /**
   * ✅ UPDATED: Document file selection with size validation
   */
  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      // ✅ Validate file size
      if (!this.validateFileSize(file)) {
        event.target.value = ''; // Reset file input
        const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
        this.documentFileError = `File size (${sizeInMB}MB) exceeds the maximum limit of ${MAX_FILE_SIZE_MB}MB.`;
        this.scrollToTop();
        return;
      }
      this.documentFileError = '';
      this.newDocument.file_path = `/uploads/${file.name}`;
    }
  }

  /**
   * ✅ UPDATED: Co-signer evidence file selection with size validation
   */
  onCosignerEvidenceSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      if (!this.validateFileSize(file)) {
        event.target.value = ''; // Reset file input
        const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
        this.fileSizeErrors['cosigner_evidence'] = `File size (${sizeInMB}MB) exceeds the maximum limit of ${MAX_FILE_SIZE_MB}MB.`;
        this.scrollToTop();
        return;
      }
      delete this.fileSizeErrors['cosigner_evidence'];
      this.cosignerEvidenceFile = file;
    }
  }

  /**
   * ✅ UPDATED: Co-signer photo ID selection with size validation
   */
  onCosignerPhotoIdSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      if (!this.validateFileSize(file)) {
        event.target.value = ''; // Reset file input
        const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
        this.fileSizeErrors['cosigner_photo'] = `File size (${sizeInMB}MB) exceeds the maximum limit of ${MAX_FILE_SIZE_MB}MB.`;
        this.scrollToTop();
        return;
      }
      delete this.fileSizeErrors['cosigner_photo'];
      this.cosignerPhotoIdFile = file;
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

  /**
   * ✅ OnSubmit - validate ALL fields
   */
  onSubmit(): void {
    if (!this.isLastStep) {
      this.goToNextStep();
      return;
    }

    this.errorMessages = [];
    this.successMessage = '';

    // ✅ Mark ALL fields as touched and add to validatedFields
    Object.keys(this.form.controls).forEach(key => {
      const ctrl = this.form.get(key);
      if (ctrl) {
        ctrl.markAsTouched();
        this.validatedFields.add(key);
        ctrl.updateValueAndValidity({ onlySelf: true });
      }
    });

    if (this.form.invalid) {
      this.errorMessages = ['Please fill in all required fields correctly.'];
      this.scrollToTop();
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
      cosigner_evidence_of_occupation: this.cosignerEvidenceFile,
      cosigner_photo_id: this.cosignerPhotoIdFile,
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
        this.scrollToTop();
      },
      error: (err) => {
        this.isSubmitting = false;

        const errorMessage = err?.error?.message || '';
        const errorErrors = err?.error?.errors;

        if (errorMessage && errorMessage.toLowerCase().includes('email already exists')) {
          const emailCtrl = this.form.get('email');
          emailCtrl?.setErrors({
            ...emailCtrl?.errors,
            emailExists: true
          });
          emailCtrl?.markAsTouched();
          this.validatedFields.add('email');

          this.errorMessages = ['The email address you entered is already registered. Please use a different email address.'];

          const emailElement = document.querySelector('input[formcontrolname="email"]');
          if (emailElement) {
            emailElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
            (emailElement as HTMLElement).focus();
          }
        } else if (errorErrors) {
          this.errorMessages = Object.values(errorErrors).flat() as string[];
        } else {
          this.errorMessages = [errorMessage || 'Failed to create customer. Please try again.'];
        }

        this.scrollToTop();
      },
    });
  }

  closeSuccessModal(): void {
    this.showSuccessModal = false;
    this.successData = null;
    this.customerDocuments = [];
    this.cosignerEvidenceFile = null;
    this.cosignerPhotoIdFile = null;
    this.currentStepIndex = 0;
    this.validatedFields.clear();
    // ✅ Clear file errors
    this.fileSizeErrors = {};
    this.documentFileError = '';
    this.form.reset({
      customer_type: 'personal',
      country: 'Nigeria',
      cosigner_country: 'Nigeria',
      status: 'active',
    });
    this.scrollToTop();
  }

  goToCustomerList(): void {
    this.showSuccessModal = false;
    this.router.navigate(['/staff/customers']);
  }

  cancel(): void {
    this.router.navigate(['/staff/customers']);
  }
}