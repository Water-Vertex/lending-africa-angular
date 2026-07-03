import { Routes } from '@angular/router';
import { Login } from './components/auth/login/login';
import { authGuard } from './guards/auth-guard';
import { Logout } from './components/auth/logout/logout';

export const routes: Routes = [
  { path: 'login', component: Login },

];