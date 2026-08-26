import { Routes } from '@angular/router';

import { Login } from './components/auth/login/login';
import { Logout } from './components/auth/logout/logout';

import { AdminLayout } from './components/admin/layouts/admin-layout/admin-layout';
import { Dashboard } from './components/admin/pages/dashboard/dashboard';

import { LoanProductList } from './components/admin/pages/loan-products/loan-products-list/loan-products-list';
import { LoanProductForm } from './components/admin/pages/loan-products/loan-products-add/loan-products-add';

import { authGuard } from './guards/auth-guard';
import { RoleList } from './components/admin/pages/roles/role-list/role-list';
import { RoleAdd } from './components/admin/pages/roles/role-add/role-add';
import { RoleEdit } from './components/admin/pages/roles/role-edit/role-edit';
import { UserList } from './components/admin/pages/users/user-list/user-list';
import { UserAdd } from './components/admin/pages/users/user-add/user-add';
import { UserEdit } from './components/admin/pages/users/user-edit/user-edit';
import { CollateralTypesList } from './components/admin/pages/collaterals/collaterals-types-list/collaterals-types-list';
import { CollateralTypesAdd } from './components/admin/pages/collaterals/collaterals-types-add/collaterals-types-add';
import { CollateralTypesEdit } from './components/admin/pages/collaterals/collaterals-types-edit/collaterals-types-edit';
import { CollateralsList } from './components/admin/pages/collaterals/collaterals-list/collaterals-list';
import { CollateralsAdd } from './components/admin/pages/collaterals/collaterals-add/collaterals-add';
import { CollateralsEdit } from './components/admin/pages/collaterals/collaterals-edit/collaterals-edit';

import { CustomerList } from './components/admin/pages/customers/customer-list/customer-list';
import { CustomerAdd } from './components/admin/pages/customers/customer-add/customer-add';
import { CustomerEdit } from './components/admin/pages/customers/customer-edit/customer-edit';
import { CustomerDetail } from './components/admin/pages/customers/customer-detail/customer-detail';
import { StaffList } from './components/admin/pages/staff/staff-list/staff-list';
import { StaffAdd } from './components/admin/pages/staff/staff-add/staff-add';
import { StaffEdit } from './components/admin/pages/staff/staff-edit/staff-edit';
import { BankList } from './components/admin/pages/Bank/bank-list/bank-list';
import { BankAdd } from './components/admin/pages/Bank/bank-add/bank-add';
import { BankEdit } from './components/admin/pages/Bank/bank-edit/bank-edit';
import { LoanInquiresListComponent } from './components/admin/pages/loan-inquires/loan-inquires-list/loan-inquires-list';
import { FaqListComponent } from './components/admin/pages/faq/faq-list/faq-list';
import { FaqAddComponent } from './components/admin/pages/faq/faq-add/faq-add';
import { FaqEditComponent } from './components/admin/pages/faq/faq-edit/faq-edit';
import { LoanApplicationsListComponent } from './components/admin/pages/loan-applications/loan-applications-list/loan-applications-list';
import { PasswordReset } from './components/admin/pages/password/password-reset/password-reset';
import { StaffLogin } from './components/auth/staff-login/staff-login';
import { StaffLayout } from './components/staff/layouts/staff-layout/staff-layout';
import { staffAuthGuard } from './guards/staff-auth-guard';
import { StaffLogout } from './components/auth/staff-logout/staff-logout';
import { StaffDashboard } from './components/staff/pages/dashboard/dashboard';
import { CustomerByStaff } from './components/staff/pages/customer/customer-add/customer-add';
import { ProfileEdit } from './components/staff/pages/profile/profile-edit/profile-edit';
import { ContactList } from './components/admin/pages/contact/contact-list/contact-list';
import { PolicyList } from './components/admin/pages/policy/policy-list/policy-list';
import { PolicyAdd} from './components/admin/pages/policy/policy-add/policy-add';
import { PolicyEdit} from './components/admin/pages/policy/policy-edit/policy-edit';
import { CustomerListStaff } from './components/staff/pages/customer/customer-list/customer-list';
import { LoanApplicationDetailComponent } from './components/admin/pages/loan-applications/loan-application-detail/loan-application-detail';
import { StaffPasswordReset } from './components/staff/pages/password/password-reset/password-reset';
import { AgreementList } from './components/admin/pages/agreement/agreement-list/agreement-list';
import { AgreementAdd } from './components/admin/pages/agreement/agreement-add/agreement-add';
import { AgreementEdit } from './components/admin/pages/agreement/agreement-edit/agreement-edit';
import { CustomerByStaffEdit } from './components/staff/pages/customer/customer-edit/customer-edit';


import { StaffForgotPassword } from './components/staff/pages/password/forgot-password/forgot-password';

import { ForgotPassword } from './components/auth/forgot-password/forgot-password';
import { ResetPassword } from './components/auth/reset-password/reset-password';
import { StaffResetPassword } from './components/staff/pages/password/reset-password/reset-password';
import { Permissions } from './components/admin/pages/permissions/permissions/permissions';

export const routes: Routes = [

  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },

  {
    path: 'login',
    component: Login
  },

  {
    path: 'logout',
    component: Logout
  },
  { path: 'forgot-password', component: ForgotPassword },
{ path: 'reset-password',  component: ResetPassword  },

  {
    path: 'admin',
    component: AdminLayout,
    canActivate: [authGuard],
    children: [

      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },

      {
        path: 'dashboard',
        component: Dashboard
      },

     // Roles Routes
      { path: 'roles', component: RoleList },
      { path: 'roles/add', component: RoleAdd },
      { path: 'roles/edit/:id', component: RoleEdit },

       { path: 'permissions', component: Permissions },

      // Users Routes
      { path: 'users', component: UserList },
      { path: 'users/add', component: UserAdd },
      { path: 'users/edit/:id', component: UserEdit },

      // Loan Products Routes
      { path: 'loan-products/list', component: LoanProductList },
      { path: 'loan-products/add', component: LoanProductForm },
      { path: 'loan-products/edit/:id', component: LoanProductForm },

      // Collateral Types Routes
      { path: 'collateral-types', component: CollateralTypesList },
      { path: 'collateral-types/add', component: CollateralTypesAdd },
      { path: 'collateral-types/edit/:id', component: CollateralTypesEdit },

      // Collaterals Routes
      { path: 'collaterals', component: CollateralsList },
      { path: 'collaterals/add', component: CollateralsAdd },
      { path: 'collaterals/edit/:id', component: CollateralsEdit },

      // FAQ Routes
      { path: 'faqs', component: FaqListComponent },
      { path: 'faqs/add', component: FaqAddComponent },
      { path: 'faqs/edit/:id', component: FaqEditComponent },

      // Contact Us Inquiries Route
      { path: 'contacts', component: ContactList },

      // Policy Routes
      { path: 'policies', component: PolicyList },
      { path: 'policies/add', component: PolicyAdd},
      { path: 'policies/edit/:id', component: PolicyEdit },
      
      // Agreement Routes
      { path: 'agreements', component: AgreementList, title: 'Loan Agreements' },
      { path: 'agreements/add', component: AgreementAdd, title: 'Add Agreement' },
      { path: 'agreements/edit/:id', component: AgreementEdit, title: 'Edit Agreement' },

      // Admin Password
      {
        path: 'password',
        component: PasswordReset,
        title: 'Change Password',
      },
      
      {
        path: 'loan-applications',
        component: LoanApplicationsListComponent,
        title: 'Loan Applications',
      },
      
      // Banks Routes
      { 
        path: 'banks', 
        component: BankList 
      },
      { 
        path: 'banks/add', 
        component: BankAdd 
      },
      { 
        path: 'banks/edit/:id', 
        component: BankEdit 
      },

      // Customers Routes
      { path: 'customers/list', component: CustomerList },
      { path: 'customers/add', component: CustomerAdd },
      { path: 'customers/:id', component: CustomerDetail },
      { path: 'customers/edit/:id', component: CustomerEdit },

      // Staff Routes
      { path: 'staff', component: StaffList },
      { path: 'staff/add', component: StaffAdd },
      { path: 'staff/edit/:id', component: StaffEdit },
      
      {
        path: 'loan-applications/:id',
        component: LoanApplicationDetailComponent,
      },
      
      // Loan Inquiries Routes
      { path: 'loan-inquiries', component: LoanInquiresListComponent, title: 'Loan Application Inquiries' },
    ]
  },

  // ============================================================
  // ✅ STAFF AUTH ROUTES (PUBLIC - No Auth Required)
  // ============================================================
  
  { 
    path: 'staff/login', 
    component: StaffLogin 
  },

  // ✅ Staff Forgot Password - Public Route
  { 
    path: 'staff/forgot-password', 
    component: StaffForgotPassword 
  },

  // ✅ Staff Reset Password - Public Route (token & email query params ke saath)
  { 
    path: 'staff/reset-password', 
    component: StaffResetPassword
  },

  // ============================================================
  // ✅ STAFF PROTECTED ROUTES (Auth Required)
  // ============================================================
  
  {
    path: 'staff',
    component: StaffLayout,
    canActivate: [staffAuthGuard],
    children: [
      { path: 'logout', component: StaffLogout },
      { path: 'dashboard', component: StaffDashboard },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'customers/add', component: CustomerByStaff, title: 'Register Customer' },
      { path: 'customers/detail', component: CustomerDetail},
      { path: 'customers/success', component: CustomerDetail },
      { path: 'profile', component: ProfileEdit },
      { path: 'customers', component: CustomerListStaff },
      { path: 'customers/edit/:id', component: CustomerByStaffEdit },
      { path: 'password-reset', component: StaffPasswordReset },
    ],
  },

  {
    path: '**',
    redirectTo: 'login'
  },
];