import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../../services/auth/auth.service'; 

/** Signed-in users can't open login / register / forgot-password; they are sent to the home page. */
export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  return !auth.isLoggedIn() || router.createUrlTree(['/']);
};