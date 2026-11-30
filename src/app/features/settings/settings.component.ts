import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { AccountService } from '../../core/services/account/account.service';
import { AuthService } from '../../core/services/auth/auth.service'; // adjust path

type PasswordKey = 'currentPassword' | 'password' | 'rePassword';
type Message = { type: 'success' | 'error'; text: string } | null;

function passwordsMatch(group: AbstractControl): ValidationErrors | null {
  return group.get('password')?.value === group.get('rePassword')?.value ? null : { mismatch: true };
}

@Component({
  selector: 'app-settings',
  imports: [ReactiveFormsModule],
  templateUrl: './settings.component.html',
})
export class SettingsComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly accountService = inject(AccountService);

  /* ---------- Account information (read-only) ---------- */
  readonly userId = signal('');
  readonly role = computed(() => this.auth.user()?.role ?? 'user');

  /* ---------- Profile ---------- */
  readonly profileForm = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(3)] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    phone: new FormControl('', { nonNullable: true, validators: [Validators.pattern(/^01[0125][0-9]{8}$/)] }),
  });
  readonly isSavingProfile = signal(false);
  readonly profileMessage = signal<Message>(null);

  /* ---------- Password ---------- */
  readonly passwordForm = new FormGroup(
    {
      currentPassword: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
      password: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(6)] }),
      rePassword: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    },
    { validators: passwordsMatch },
  );
  readonly isChangingPassword = signal(false);
  readonly passwordMessage = signal<Message>(null);

  readonly passwordFields: { key: PasswordKey; label: string; placeholder: string; hint?: string }[] = [
    { key: 'currentPassword', label: 'Current Password', placeholder: 'Enter your current password' },
    { key: 'password', label: 'New Password', placeholder: 'Enter your new password', hint: 'Must be at least 6 characters' },
    { key: 'rePassword', label: 'Confirm New Password', placeholder: 'Confirm your new password' },
  ];
  readonly visible = signal<Record<PasswordKey, boolean>>({
    currentPassword: false,
    password: false,
    rePassword: false,
  });

  ngOnInit(): void {
    const user = this.auth.user();
    if (user) {
      this.profileForm.patchValue({ name: user.name, email: user.email, phone: user.phone ?? '' });
    }
    this.userId.set(this.idFromToken(this.auth.token()));
  }

  toggleVisibility(key: PasswordKey) {
    this.visible.update((v) => ({ ...v, [key]: !v[key] }));
  }

  showError(form: FormGroup, name: string): boolean {
    const control = form.get(name);
    return !!control && control.invalid && control.touched;
  }
  /** The API puts the useful text in `errors.msg`; `message` is often just "fail". */
private apiError(err: HttpErrorResponse, fallback: string): string {
  const e = err.error;
  if (e?.errors?.msg) return e.errors.msg;
  if (Array.isArray(e?.errors) && e.errors[0]?.msg) return e.errors[0].msg;
  if (e?.message && e.message !== 'fail') return e.message;
  return fallback;
}

saveProfile() {
  if (this.profileForm.invalid) {
    this.profileForm.markAllAsTouched();
    return;
  }

  this.isSavingProfile.set(true);
  this.profileMessage.set(null);

  const values = this.profileForm.getRawValue();

  // the API validates phone whenever it is present, so omit it when empty
  const body: { name: string; email: string; phone?: string } = {
    name: values.name,
    email: values.email,
  };
  if (values.phone) body.phone = values.phone;

  this.accountService.updateProfile(body).subscribe({
    next: () => {
      this.auth.updateUser({ name: values.name, email: values.email, phone: values.phone });
      this.isSavingProfile.set(false);
      this.profileMessage.set({ type: 'success', text: 'Profile updated successfully.' });
    },
    error: (err: HttpErrorResponse) => {
      this.isSavingProfile.set(false);
      this.profileMessage.set({ type: 'error', text: this.apiError(err, 'Could not update your profile.') });
    },
  });
}
  changePassword() {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    this.isChangingPassword.set(true);
    this.passwordMessage.set(null);

    this.accountService.changePassword(this.passwordForm.getRawValue()).subscribe({
      next: (res) => {
        if (res.token) this.auth.updateToken(res.token);
        this.isChangingPassword.set(false);
        this.passwordForm.reset();
        this.passwordMessage.set({ type: 'success', text: 'Password changed successfully.' });
      },
      error: (err: HttpErrorResponse) => {
        this.isChangingPassword.set(false);
        this.passwordMessage.set({ type: 'error', text: err.error?.message ?? 'Could not change your password.' });
      },
    });
  }

  /** The sign-in response has no user id, but the JWT payload does. */
  private idFromToken(token: string | null): string {
    if (!token) return '';
    try {
      const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      return JSON.parse(atob(payload)).id ?? '';
    } catch {
      return '';
    }
  }
}