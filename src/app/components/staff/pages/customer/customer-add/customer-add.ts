

// import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { Router } from '@angular/router';
// import {
//   FormBuilder,
//   FormGroup,
//   ReactiveFormsModule,
//   Validators,
//   FormsModule,
//   AbstractControl,
//   ValidationErrors,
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

// // ✅ FILE SIZE CONSTANTS
// const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB in bytes
// const MAX_FILE_SIZE_MB = 5;

// // ✅ NIGERIAN VALIDATION RULES (regex) — same rules used in the Blade form
// const NIGERIAN_PHONE_REGEX = /^0[7-9][01]\d{8}$/;   // 11 digits, starts 070/080/090/081 etc
// const BVN_REGEX            = /^\d{11}$/;             // Bank Verification Number — exactly 11 digits
// const NIN_REGEX            = /^\d{11}$/;             // National ID Number — exactly 11 digits
// const NUBAN_REGEX          = /^\d{10}$/;             // Bank account number (NUBAN) — exactly 10 digits
// const CAC_REGEX            = /^RC\d{6,7}$/i;         // CAC Registration Number — RC + 6-7 digits
// const TIN_REGEX            = /^\d{10}(\-\d{4})?$/;   // Tax ID Number — 10 digits (optionally -XXXX)
// const NAME_REGEX           = /^[a-zA-Z\s'\-]{2,100}$/; // Letters, spaces, apostrophe, hyphen only

// // ✅ Custom validator: age must be between minAge and maxAge (18-80)
// function ageRangeValidator(minAge: number, maxAge: number) {
//   return (control: AbstractControl): ValidationErrors | null => {
//     if (!control.value) return null; // let Validators.required handle empty case
//     const dob = new Date(control.value);
//     if (isNaN(dob.getTime())) return null;
//     const age = Math.floor((Date.now() - dob.getTime()) / (1000 * 60 * 60 * 24 * 365.25));
//     if (age < minAge) return { ageTooYoung: true };
//     if (age > maxAge) return { ageTooOld: true };
//     return null;
//   };
// }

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

//   banks: Bank[] = [];

//   cosignerEvidenceFile: File | null = null;
//   cosignerPhotoIdFile: File | null = null;

//   // ✅ File size error tracking
//   fileSizeErrors: { [key: string]: string } = {};
//   documentFileError: string = '';
//   MAX_FILE_SIZE_MB = MAX_FILE_SIZE_MB;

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

//   // ✅ Floating toast for Next/Submit error notifications
//   showToast = false;
//   toastMessage = '';
//   private toastTimer: any = null;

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

//   // ✅ Track which fields have been validated/touched
//   private validatedFields: Set<string> = new Set();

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

//   private bankFields = ['bank_id', 'account_name', 'account_number'];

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
//           this.validatedFields.add('email');
//         } else if (response && response.exists === false) {
//           this.clearEmailError();
//         }

//         this.cdr.detectChanges();
//       });

//     // ✅ Clear validation when user types in any field
//     Object.keys(this.form.controls).forEach(key => {
//       this.form.get(key)?.valueChanges.subscribe(() => {
//         this.validatedFields.delete(key);
//         if (this.errorMessages.length > 0) {
//           this.errorMessages = [];
//         }
//       });
//     });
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
//             this.validatedFields.add('email');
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
//       // ✅ CUSTOMER FIELDS — with Nigerian validation rules
//       customer_type: ['', Validators.required],
//       first_name: ['', [Validators.required, Validators.pattern(NAME_REGEX)]],
//       last_name: ['', [Validators.required, Validators.pattern(NAME_REGEX)]],
//       middle_name: ['', [Validators.pattern(NAME_REGEX)]],
//       date_of_birth: ['', [Validators.required, ageRangeValidator(18, 80)]],
//       gender: ['', Validators.required],
//       national_id: ['', [Validators.required, Validators.pattern(NIN_REGEX)]], // NIN — 11 digits
//       email: ['', [Validators.required, Validators.email]],
//       phone_primary: ['', [Validators.required, Validators.pattern(NIGERIAN_PHONE_REGEX)]],
//       phone_secondary: ['', [Validators.pattern(NIGERIAN_PHONE_REGEX)]],
//       occupation: ['', Validators.required],
//       monthly_income: [null, [Validators.required, Validators.min(0)]],
//       country: ['', Validators.required],
//       state: ['', [Validators.required, Validators.minLength(2)]],
//       city: ['', [Validators.required, Validators.minLength(2)]],
//       local_government_area: ['', Validators.required],
//       address: ['', [Validators.required, Validators.minLength(10)]],
//       status: ['', Validators.required],

//       // ✅ BUSINESS FIELDS — CAC / TIN rules applied in updateBusinessValidators()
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

//       // ✅ BANK FIELDS — NUBAN rule for account_number
//       bank_id: [null, Validators.required],
//       account_name: ['', [Validators.required, Validators.minLength(3)]],
//       account_number: ['', [Validators.required, Validators.pattern(NUBAN_REGEX)]],

//       // ✅ CO-SIGNER FIELDS — BVN / phone / name rules applied in updateCosignerValidators()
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
//       cosigner_country: [''],
//       cosigner_bvn: [''],
//       cosigner_relationship: [''],

//       // ✅ LOAN FIELDS
//       loan_product_id: [null, Validators.required],
//       loan_amount: [null, [Validators.required, Validators.min(0)]],
//       duration_months: [null, [Validators.required, Validators.min(1), Validators.max(360)]],
//       purpose: ['', [Validators.required, Validators.minLength(20)]],
//     });

//     // ✅ Business validators update on customer type change
//     this.updateBusinessValidators();
//     this.form.get('customer_type')?.valueChanges.subscribe(() => {
//       this.updateBusinessValidators();
//     });

//     // ✅ Co-signer validators
//     this.updateCosignerValidators();
//   }

//   /**
//    * ✅ Business validators — SME ke liye sab fields required + CAC/TIN pattern rules
//    */
//   private updateBusinessValidators(): void {
//     const isSme = this.form.get('customer_type')?.value === 'sme';

//     const fieldRules: { [key: string]: any[] } = {
//       business_name: [Validators.required, Validators.minLength(2)],
//       business_type: [Validators.required],
//       registration_number: [Validators.required, Validators.pattern(CAC_REGEX)], // RC1234567
//       tax_number: [Validators.required, Validators.pattern(TIN_REGEX)],          // 10 digits
//       business_monthly_revenue: [Validators.required, Validators.min(0)],
//       business_monthly_expense: [Validators.required, Validators.min(0)],
//       business_address: [Validators.required, Validators.minLength(10)],
//       business_city: [Validators.required, Validators.minLength(2)],
//       business_state: [Validators.required, Validators.minLength(2)],
//       business_local_government_area: [Validators.required],
//     };

//     Object.keys(fieldRules).forEach(field => {
//       const ctrl = this.form.get(field);
//       if (ctrl) {
//         if (isSme) {
//           ctrl.setValidators(fieldRules[field]);
//         } else {
//           ctrl.clearValidators();
//         }
//         ctrl.updateValueAndValidity();
//       }
//     });
//   }

//   /**
//    * ✅ Co-signer validators — Nigerian rules (BVN, phone, name) applied here
//    */
//   private updateCosignerValidators(): void {
//     const fieldRules: { [key: string]: any[] } = {
//       cosigner_first_name: [Validators.required, Validators.pattern(NAME_REGEX)],
//       cosigner_last_name: [Validators.required, Validators.pattern(NAME_REGEX)],
//       cosigner_middle_name: [Validators.pattern(NAME_REGEX)],
//       cosigner_date_of_birth: [ageRangeValidator(18, 80)],
//       cosigner_occupation: [Validators.minLength(2)],
//       cosigner_email: [Validators.email],
//       cosigner_phone_primary: [Validators.required, Validators.pattern(NIGERIAN_PHONE_REGEX)],
//       cosigner_phone_secondary: [Validators.pattern(NIGERIAN_PHONE_REGEX)],
//       cosigner_address: [Validators.minLength(10)],
//       cosigner_city: [Validators.minLength(2)],
//       cosigner_state: [Validators.minLength(2)],
//       cosigner_country: [],
//       cosigner_bvn: [Validators.required, Validators.pattern(BVN_REGEX)], // 11 digits
//       cosigner_relationship: [Validators.required, Validators.minLength(2)],
//     };

//     Object.keys(fieldRules).forEach(field => {
//       const ctrl = this.form.get(field);
//       if (ctrl) {
//         ctrl.setValidators(fieldRules[field]);
//         ctrl.updateValueAndValidity();
//       }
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

//   /**
//    * ✅ Field invalid check — error SIRF tab dikhega jab:
//    *    1. Field touched ho (yani user field se bahar nikal chuka ho — blur), YA
//    *    2. Next/Submit try kiya ho (validatedFields)
//    * ✅ "dirty" ko hata diya gaya hai — is wajah se ab typing ke dauran
//    *    (character by character) error flash nahi hoga, sirf field
//    *    chhodne (blur) ke baad dikhega.
//    */
//   isFieldInvalid(field: string): boolean {
//     const ctrl = this.form.get(field);
//     if (!ctrl) return false;

//     const shouldValidate = ctrl.touched || this.validatedFields.has(field);

//     return ctrl.invalid && shouldValidate;
//   }

//   /**
//    * ✅ Called on (focus) of every field — jab user dobara us field mein
//    * click/type karay to error turant chup jaye (touched reset). Jab
//    * dobara bahar (blur) jayega to Angular khud touched=true kar dega
//    * aur error sahi/ghalat ke hisaab se dobara dikh jayega.
//    */
//   resetTouch(field: string): void {
//     const ctrl = this.form.get(field);
//     if (ctrl) {
//       ctrl.markAsUntouched();
//     }
//     this.validatedFields.delete(field);
//   }

//   /**
//    * ✅ Floating toast — Next / Submit pe error hone par 4 second ke liye
//    * dikhta hai, phir khud ba khud gayab ho jata hai.
//    */
//   private triggerToast(message: string): void {
//     this.toastMessage = message;
//     this.showToast = true;

//     if (this.toastTimer) {
//       clearTimeout(this.toastTimer);
//     }
//     this.toastTimer = setTimeout(() => {
//       this.showToast = false;
//       this.cdr.detectChanges();
//     }, 4000);
//   }

//   /**
//    * ✅ SCROLL TO TOP HELPER
//    */
//   private scrollToTop(): void {
//     window.scrollTo({ top: 0, behavior: 'smooth' });
//     setTimeout(() => {
//       window.scrollTo({ top: 0, behavior: 'smooth' });
//     }, 100);
//   }

//   /**
//    * ✅ Go to next step — validate ALL fields in current step
//    */
//   goToNextStep(): void {
//     const fields = this.getCurrentStepFields();
//     let hasError = false;

//     fields.forEach((f) => {
//       const ctrl = this.form.get(f);
//       if (ctrl) {
//         ctrl.markAsTouched();
//         this.validatedFields.add(f);
//         ctrl.updateValueAndValidity({ onlySelf: true });
//       }
//     });

//     fields.forEach((f) => {
//       const ctrl = this.form.get(f);
//       if (ctrl && ctrl.invalid) {
//         hasError = true;
//       }
//     });

//     if (hasError) {
//       this.errorMessages = ['Please fill in all required fields correctly.'];
//       this.triggerToast('Please fill in all required fields correctly before continuing.');
//       this.scrollToTop();
//       return;
//     }

//     this.errorMessages = [];
//     if (!this.isLastStep) {
//       this.currentStepIndex++;
//       this.scrollToTop();
//     }
//   }

//   goToPreviousStep(): void {
//     this.errorMessages = [];
//     if (!this.isFirstStep) {
//       this.currentStepIndex--;
//       this.scrollToTop();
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
//         this.scrollToTop();
//       },
//     });
//   }

//   private loadBanks(): void {
//     this.customerByStaffService.getBanks().subscribe({
//       next: (res) => {
//         this.banks = res.data || [];
//       },
//       error: () => {
//         this.errorMessages = ['Unable to load banks. Please refresh and try again.'];
//         this.scrollToTop();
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

//     this.documentFileError = '';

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

//   private validateFileSize(file: File): boolean {
//     if (file.size > MAX_FILE_SIZE) {
//       return false;
//     }
//     return true;
//   }

//   onFileSelected(event: any): void {
//     const file = event.target.files[0];
//     if (file) {
//       if (!this.validateFileSize(file)) {
//         event.target.value = '';
//         const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
//         this.documentFileError = `File size (${sizeInMB}MB) exceeds the maximum limit of ${MAX_FILE_SIZE_MB}MB.`;
//         this.scrollToTop();
//         return;
//       }
//       this.documentFileError = '';
//       this.newDocument.file_path = `/uploads/${file.name}`;
//     }
//   }

//   onCosignerEvidenceSelected(event: any): void {
//     const file = event.target.files[0];
//     if (file) {
//       if (!this.validateFileSize(file)) {
//         event.target.value = '';
//         const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
//         this.fileSizeErrors['cosigner_evidence'] = `File size (${sizeInMB}MB) exceeds the maximum limit of ${MAX_FILE_SIZE_MB}MB.`;
//         this.scrollToTop();
//         return;
//       }
//       delete this.fileSizeErrors['cosigner_evidence'];
//       this.cosignerEvidenceFile = file;
//     }
//   }

//   onCosignerPhotoIdSelected(event: any): void {
//     const file = event.target.files[0];
//     if (file) {
//       if (!this.validateFileSize(file)) {
//         event.target.value = '';
//         const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
//         this.fileSizeErrors['cosigner_photo'] = `File size (${sizeInMB}MB) exceeds the maximum limit of ${MAX_FILE_SIZE_MB}MB.`;
//         this.scrollToTop();
//         return;
//       }
//       delete this.fileSizeErrors['cosigner_photo'];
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

//     Object.keys(this.form.controls).forEach(key => {
//       const ctrl = this.form.get(key);
//       if (ctrl) {
//         ctrl.markAsTouched();
//         this.validatedFields.add(key);
//         ctrl.updateValueAndValidity({ onlySelf: true });
//       }
//     });

//     if (this.form.invalid) {
//       this.errorMessages = ['Please fill in all required fields correctly.'];
//       this.triggerToast('Some fields are invalid. Please review and fix the highlighted fields.');
//       this.scrollToTop();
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
//         this.scrollToTop();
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
//           this.validatedFields.add('email');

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

//         this.triggerToast(this.errorMessages[0] || 'Something went wrong. Please try again.');
//         this.scrollToTop();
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
//     this.validatedFields.clear();
//     this.fileSizeErrors = {};
//     this.documentFileError = '';
//     this.form.reset({
//       customer_type: 'personal',
//       country: 'Nigeria',
//       cosigner_country: 'Nigeria',
//       status: 'active',
//     });
//     this.scrollToTop();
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
  AbstractControl,
  ValidationErrors,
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

// ✅ NIGERIAN VALIDATION RULES (regex) — same rules used in the Blade form
const NIGERIAN_PHONE_REGEX = /^0[7-9][01]\d{8}$/;   // 11 digits, starts 070/080/090/081 etc
const BVN_REGEX            = /^\d{11}$/;             // Bank Verification Number — exactly 11 digits
const NIN_REGEX            = /^\d{11}$/;             // National ID Number — exactly 11 digits
const NUBAN_REGEX          = /^\d{10}$/;             // Bank account number (NUBAN) — exactly 10 digits
const CAC_REGEX            = /^RC\d{6,7}$/i;         // CAC Registration Number — RC + 6-7 digits
const TIN_REGEX            = /^\d{10}(\-\d{4})?$/;   // Tax ID Number — 10 digits (optionally -XXXX)
const NAME_REGEX           = /^[a-zA-Z\s'\-]{2,100}$/; // Letters, spaces, apostrophe, hyphen only

// ✅ Custom validator: age must be between minAge and maxAge (18-80)
function ageRangeValidator(minAge: number, maxAge: number) {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null; // let Validators.required handle empty case
    const dob = new Date(control.value);
    if (isNaN(dob.getTime())) return null;
    const age = Math.floor((Date.now() - dob.getTime()) / (1000 * 60 * 60 * 24 * 365.25));
    if (age < minAge) return { ageTooYoung: true };
    if (age > maxAge) return { ageTooOld: true };
    return null;
  };
}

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

  // ✅ Duration dropdown options
  durationOptions: number[] = [];

  // ✅ Floating toast for Next/Submit error notifications
  showToast = false;
  toastMessage = '';
  private toastTimer: any = null;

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
      // ✅ CUSTOMER FIELDS — with Nigerian validation rules
      customer_type: ['', Validators.required],
      first_name: ['', [Validators.required, Validators.pattern(NAME_REGEX)]],
      last_name: ['', [Validators.required, Validators.pattern(NAME_REGEX)]],
      middle_name: ['', [Validators.pattern(NAME_REGEX)]],
      date_of_birth: ['', [Validators.required, ageRangeValidator(18, 80)]],
      gender: ['', Validators.required],
      national_id: ['', [Validators.required, Validators.pattern(NIN_REGEX)]],
      email: ['', [Validators.required, Validators.email]],
      phone_primary: ['', [Validators.required, Validators.pattern(NIGERIAN_PHONE_REGEX)]],
      phone_secondary: ['', [Validators.pattern(NIGERIAN_PHONE_REGEX)]],
      occupation: ['', Validators.required],
      monthly_income: [null, [Validators.required, Validators.min(0)]],
      country: ['', Validators.required],
      state: ['', [Validators.required, Validators.minLength(2)]],
      city: ['', [Validators.required, Validators.minLength(2)]],
      local_government_area: ['', Validators.required],
      address: ['', [Validators.required, Validators.minLength(10)]],
      status: ['', Validators.required],

      // ✅ BUSINESS FIELDS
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

      // ✅ BANK FIELDS
      bank_id: [null, Validators.required],
      account_name: ['', [Validators.required, Validators.minLength(3)]],
      account_number: ['', [Validators.required, Validators.pattern(NUBAN_REGEX)]],

      // ✅ CO-SIGNER FIELDS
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

      // ✅ LOAN FIELDS
      loan_product_id: [null, Validators.required],
      loan_amount: [null, [Validators.required, Validators.min(0)]],
      duration_months: [null, Validators.required],
      purpose: ['', [Validators.required, Validators.minLength(20)]],
    });

    // ✅ Business validators update on customer type change
    this.updateBusinessValidators();
    this.form.get('customer_type')?.valueChanges.subscribe(() => {
      this.updateBusinessValidators();
    });

    // ✅ Co-signer validators
    this.updateCosignerValidators();
  }

  /**
   * ✅ Business validators — SME ke liye sab fields required + CAC/TIN pattern rules
   */
  private updateBusinessValidators(): void {
    const isSme = this.form.get('customer_type')?.value === 'sme';

    const fieldRules: { [key: string]: any[] } = {
      business_name: [Validators.required, Validators.minLength(2)],
      business_type: [Validators.required],
      registration_number: [Validators.required, Validators.pattern(CAC_REGEX)],
      tax_number: [Validators.required, Validators.pattern(TIN_REGEX)],
      business_monthly_revenue: [Validators.required, Validators.min(0)],
      business_monthly_expense: [Validators.required, Validators.min(0)],
      business_address: [Validators.required, Validators.minLength(10)],
      business_city: [Validators.required, Validators.minLength(2)],
      business_state: [Validators.required, Validators.minLength(2)],
      business_local_government_area: [Validators.required],
    };

    Object.keys(fieldRules).forEach(field => {
      const ctrl = this.form.get(field);
      if (ctrl) {
        if (isSme) {
          ctrl.setValidators(fieldRules[field]);
        } else {
          ctrl.clearValidators();
        }
        ctrl.updateValueAndValidity();
      }
    });
  }

  /**
   * ✅ Co-signer validators — Nigerian rules (BVN, phone, name) applied here
   */
  private updateCosignerValidators(): void {
    const fieldRules: { [key: string]: any[] } = {
      cosigner_first_name: [Validators.required, Validators.pattern(NAME_REGEX)],
      cosigner_last_name: [Validators.required, Validators.pattern(NAME_REGEX)],
      cosigner_middle_name: [Validators.pattern(NAME_REGEX)],
      cosigner_date_of_birth: [ageRangeValidator(18, 80)],
      cosigner_occupation: [Validators.minLength(2)],
      cosigner_email: [Validators.email],
      cosigner_phone_primary: [Validators.required, Validators.pattern(NIGERIAN_PHONE_REGEX)],
      cosigner_phone_secondary: [Validators.pattern(NIGERIAN_PHONE_REGEX)],
      cosigner_address: [Validators.minLength(10)],
      cosigner_city: [Validators.minLength(2)],
      cosigner_state: [Validators.minLength(2)],
      cosigner_country: [],
      cosigner_bvn: [Validators.required, Validators.pattern(BVN_REGEX)],
      cosigner_relationship: [Validators.required, Validators.minLength(2)],
    };

    Object.keys(fieldRules).forEach(field => {
      const ctrl = this.form.get(field);
      if (ctrl) {
        ctrl.setValidators(fieldRules[field]);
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
   * ✅ Field invalid check — error SIRF tab dikhega jab:
   *    1. Field touched ho (yani user field se bahar nikal chuka ho — blur), YA
   *    2. Next/Submit try kiya ho (validatedFields)
   */
  isFieldInvalid(field: string): boolean {
    const ctrl = this.form.get(field);
    if (!ctrl) return false;

    const shouldValidate = ctrl.touched || this.validatedFields.has(field);

    return ctrl.invalid && shouldValidate;
  }

  /**
   * ✅ Called on (focus) of every field — jab user dobara us field mein
   * click/type karay to error turant chup jaye (touched reset).
   */
  resetTouch(field: string): void {
    const ctrl = this.form.get(field);
    if (ctrl) {
      ctrl.markAsUntouched();
    }
    this.validatedFields.delete(field);
  }

  /**
   * ✅ Floating toast — Next / Submit pe error hone par 4 second ke liye
   * dikhta hai, phir khud ba khud gayab ho jata hai.
   */
  private triggerToast(message: string): void {
    this.toastMessage = message;
    this.showToast = true;

    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }
    this.toastTimer = setTimeout(() => {
      this.showToast = false;
      this.cdr.detectChanges();
    }, 4000);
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
   * ✅ Go to next step — validate ALL fields in current step
   */
  goToNextStep(): void {
    const fields = this.getCurrentStepFields();
    let hasError = false;

    fields.forEach((f) => {
      const ctrl = this.form.get(f);
      if (ctrl) {
        ctrl.markAsTouched();
        this.validatedFields.add(f);
        ctrl.updateValueAndValidity({ onlySelf: true });
      }
    });

    fields.forEach((f) => {
      const ctrl = this.form.get(f);
      if (ctrl && ctrl.invalid) {
        hasError = true;
      }
    });

    if (hasError) {
      this.errorMessages = ['Please fill in all required fields correctly.'];
      this.triggerToast('Please fill in all required fields correctly before continuing.');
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

  /**
   * ✅ Generate duration options from min to max
   */
  private generateDurationOptions(min: number, max: number): void {
    this.durationOptions = [];
    for (let i = min; i <= max; i++) {
      this.durationOptions.push(i);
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

      // ✅ GENERATE DURATION OPTIONS - min to max
      this.generateDurationOptions(
        this.selectedProduct.minimum_duration_month || 3,
        this.selectedProduct.duration_months || 36
      );

      // ✅ Auto-select first option
      const durationCtrl = this.form.get('duration_months');
      if (this.durationOptions.length > 0) {
        durationCtrl?.setValue(this.durationOptions[0]);
      }
    }
  }

  addDocument(): void {
    if (!this.newDocument.file_path) {
      alert('Please select a file first.');
      return;
    }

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

  private validateFileSize(file: File): boolean {
    if (file.size > MAX_FILE_SIZE) {
      return false;
    }
    return true;
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      if (!this.validateFileSize(file)) {
        event.target.value = '';
        const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
        this.documentFileError = `File size (${sizeInMB}MB) exceeds the maximum limit of ${MAX_FILE_SIZE_MB}MB.`;
        this.scrollToTop();
        return;
      }
      this.documentFileError = '';
      this.newDocument.file_path = `/uploads/${file.name}`;
    }
  }

  onCosignerEvidenceSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      if (!this.validateFileSize(file)) {
        event.target.value = '';
        const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
        this.fileSizeErrors['cosigner_evidence'] = `File size (${sizeInMB}MB) exceeds the maximum limit of ${MAX_FILE_SIZE_MB}MB.`;
        this.scrollToTop();
        return;
      }
      delete this.fileSizeErrors['cosigner_evidence'];
      this.cosignerEvidenceFile = file;
    }
  }

  onCosignerPhotoIdSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      if (!this.validateFileSize(file)) {
        event.target.value = '';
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

  onSubmit(): void {
    if (!this.isLastStep) {
      this.goToNextStep();
      return;
    }

    this.errorMessages = [];
    this.successMessage = '';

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
      this.triggerToast('Some fields are invalid. Please review and fix the highlighted fields.');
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

        this.triggerToast(this.errorMessages[0] || 'Something went wrong. Please try again.');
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
    this.fileSizeErrors = {};
    this.documentFileError = '';
    this.durationOptions = [];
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