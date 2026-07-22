import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const staffAuthGuard: CanActivateFn = async () => {
  const router = inject(Router);
  const authService = inject(AuthService);

  const isLoggedIn = await authService.waitForInitialization();

  if (isLoggedIn) {
    return true;
  } else {
    router.navigate(['/staff/login']);
    return false;
  }
};