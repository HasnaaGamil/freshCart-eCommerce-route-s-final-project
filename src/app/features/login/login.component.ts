import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  /** Put your illustration in the app's public folder (e.g. public/images/login-cart.png) */
  readonly illustration = 'images/login-cart.png';

  readonly form = new FormGroup({
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    remember: new FormControl(false, { nonNullable: true }),
  });

  /** True when the visitor just created an account and was sent here */
  justRegistered = signal(false);
  showPassword = signal(false);
  isSubmitting = signal(false);
  errorMessage = signal('');

  readonly highlights = [
    { icon: 'fa-truck', label: 'Free Delivery' },
    { icon: 'fa-shield-halved', label: 'Secure Payment' },
    { icon: 'fa-clock', label: '24/7 Support' },
  ];

  readonly trust = [
    { icon: 'fa-lock', label: 'SSL Secured' },
    { icon: 'fa-user-group', label: '50K+ Users' },
    { icon: 'fa-star', label: '4.9 Rating' },
  ];

  constructor() {
    // Coming from the sign up page: fill in the new account's email and password
    const created = this.auth.takePrefill();
    if (created) {
      this.form.patchValue({ email: created.email, password: created.password });
      this.justRegistered.set(true);
    }
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set('');
    const { email, password, remember } = this.form.getRawValue();

    this.auth.login({ email, password }, remember).subscribe({
    next: () => {
      const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
      // only allow in-app paths, to avoid open redirects
      this.router.navigateByUrl(returnUrl?.startsWith('/') && !returnUrl.startsWith('//') ? returnUrl : '/');
    },
      error: (err: HttpErrorResponse) => {
        this.errorMessage.set(err.error?.message ?? 'Something went wrong. Please try again.');
        this.isSubmitting.set(false);
      },
    });
  }
}