import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth/auth.service';
/** Both password fields must match */
function passwordsMatch(group: AbstractControl): ValidationErrors | null {
  const password = group.get('password')?.value;
  const confirm = group.get('confirmPassword')?.value;
  return password && confirm && password !== confirm ? { mismatch: true } : null;
}

/** Strength levels: static class strings so Tailwind can detect them */
const STRENGTH = [
  { label: 'Weak', bar: 'bg-red-500', text: 'text-red-500' },
  { label: 'Weak', bar: 'bg-red-500', text: 'text-red-500' },
  { label: 'Fair', bar: 'bg-amber-500', text: 'text-amber-600' },
  { label: 'Good', bar: 'bg-lime-500', text: 'text-lime-600' },
  { label: 'Strong', bar: 'bg-green-600', text: 'text-green-600' },
];

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
})
export class RegisterComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  
  readonly form = new FormGroup(
    {
      name: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(3)] }),
      email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
      password: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(8)] }),
      confirmPassword: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
      // The API only accepts Egyptian mobile numbers (e.g. 01012345678)
      phone: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.pattern(/^01[0125][0-9]{8}$/)],
      }),
      terms: new FormControl(false, { nonNullable: true, validators: [Validators.requiredTrue] }),
    },
    { validators: passwordsMatch },
  );

  isSubmitting = signal(false);
  errorMessage = signal('');

  private readonly passwordValue = toSignal(this.form.controls.password.valueChanges, { initialValue: '' });

  /** 0-4: length >= 8, upper + lower case, a digit, a symbol */
  strength = computed(() => {
    const value = this.passwordValue();
    if (!value) return { ...STRENGTH[0], score: 0 };
    const score =
      Number(value.length >= 8) +
      Number(/[a-z]/.test(value) && /[A-Z]/.test(value)) +
      Number(/\d/.test(value)) +
      Number(/[^A-Za-z0-9]/.test(value));
    return { ...STRENGTH[score], score };
  });

  readonly benefits = [
    { icon: 'fa-star', title: 'Premium Quality', text: 'Premium quality products sourced from trusted suppliers.' },
    { icon: 'fa-truck-fast', title: 'Fast Delivery', text: 'Same-day delivery available in most areas' },
    { icon: 'fa-shield-halved', title: 'Secure Shopping', text: 'Your data and payments are completely secure' },
  ];

  /** True when a field was touched and is invalid */
  showError(name: 'name' | 'email' | 'password' | 'confirmPassword' | 'phone' | 'terms'): boolean {
    const control = this.form.controls[name];
    return control.invalid && control.touched;
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set('');
    const { name, email, password, confirmPassword, phone } = this.form.getRawValue();

    this.auth.register({ name, email, password, rePassword: confirmPassword, phone }).subscribe({
      next: () => {
        // Send the visitor to the login page with their new email and password filled in
        this.auth.setPrefill({ email, password });
        this.router.navigateByUrl('/login');
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage.set(err.error?.message ?? 'Something went wrong. Please try again.');
        this.isSubmitting.set(false);
      },
    });
  }
}