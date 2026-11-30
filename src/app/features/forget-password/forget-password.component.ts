import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth/auth.service'; // adjust path

type Step = 1 | 2 | 3;

function passwordsMatch(group: AbstractControl): ValidationErrors | null {
  return group.get('newPassword')?.value === group.get('confirmPassword')?.value ? null : { mismatch: true };
}

@Component({
  selector: 'app-forget-password',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './forget-password.component.html',
})
export class ForgetPasswordComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly step = signal<Step>(1);
  readonly email = signal('');
  readonly isLoading = signal(false);
  readonly errorMessage = signal('');
  readonly successMessage = signal('');

  /** seconds left before "Resend Code" is allowed again */
  readonly cooldown = signal(0);
  private timer?: ReturnType<typeof setInterval>;

  readonly showNew = signal(false);
  readonly showConfirm = signal(false);

  readonly steps = [
    { n: 1, icon: 'fa-envelope' },
    { n: 2, icon: 'fa-key' },
    { n: 3, icon: 'fa-lock' },
  ] as const;

  readonly emailForm = new FormGroup({
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
  });

  readonly codeForm = new FormGroup({
    resetCode: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/^\d{6}$/)] }),
  });

  readonly passwordForm = new FormGroup(
    {
      newPassword: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(6)] }),
      confirmPassword: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    },
    { validators: passwordsMatch },
  );

  constructor() {
    this.destroyRef.onDestroy(() => clearInterval(this.timer));
  }

  /* ---------- step 1: send the code ---------- */
  sendCode() {
    if (this.emailForm.invalid) {
      this.emailForm.markAllAsTouched();
      return;
    }
    const email = this.emailForm.controls.email.value.trim();
    this.begin();

    this.auth.forgotPassword(email).subscribe({
      next: () => {
        this.email.set(email);
        this.codeForm.reset();
        this.step.set(2);
        this.startCooldown();
        this.isLoading.set(false);
        this.successMessage.set('Reset code sent to your email!');
      },
      error: (err: HttpErrorResponse) => this.fail(err, 'Could not send the reset code.'),
    });
  }

  resendCode() {
    if (this.cooldown() > 0 || this.isLoading()) return;
    this.begin();

    this.auth.forgotPassword(this.email()).subscribe({
      next: () => {
        this.startCooldown();
        this.isLoading.set(false);
        this.successMessage.set('A new code was sent to your email.');
      },
      error: (err: HttpErrorResponse) => this.fail(err, 'Could not resend the code.'),
    });
  }

  changeEmail() {
    this.errorMessage.set('');
    this.successMessage.set('');
    this.step.set(1);
  }

  /* ---------- step 2: verify the code ---------- */
  verifyCode() {
    if (this.codeForm.invalid) {
      this.codeForm.markAllAsTouched();
      return;
    }
    this.begin();

    this.auth.verifyResetCode(this.codeForm.controls.resetCode.value).subscribe({
      next: () => {
        this.passwordForm.reset();
        this.step.set(3);
        this.isLoading.set(false);
        this.successMessage.set('Code verified!');
      },
      error: (err: HttpErrorResponse) => this.fail(err, 'Invalid or expired code.'),
    });
  }

  /* ---------- step 3: new password ---------- */
  resetPassword() {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }
    this.begin();

    this.auth.resetPassword(this.email(), this.passwordForm.controls.newPassword.value).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.router.navigate(['/login']); // adjust to your sign-in route
      },
      error: (err: HttpErrorResponse) => this.fail(err, 'Could not reset your password.'),
    });
  }

  /* ---------- helpers ---------- */
  invalid(form: FormGroup, name: string): boolean {
    const c = form.get(name);
    return !!c && c.invalid && c.touched;
  }

  /** keeps only digits in the code box (handles paste too) */
  onlyDigits(event: Event) {
    const input = event.target as HTMLInputElement;
    const digits = input.value.replace(/\D/g, '').slice(0, 6);
    if (digits !== input.value) input.value = digits;
    this.codeForm.controls.resetCode.setValue(digits);
  }

  private begin() {
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');
  }

  private fail(err: HttpErrorResponse, fallback: string) {
    this.isLoading.set(false);
    this.errorMessage.set(err.error?.message ?? fallback);
  }

  private startCooldown(seconds = 30) {
    clearInterval(this.timer);
    this.cooldown.set(seconds);
    this.timer = setInterval(() => {
      this.cooldown.update((s) => s - 1);
      if (this.cooldown() <= 0) clearInterval(this.timer);
    }, 1000);
  }
}