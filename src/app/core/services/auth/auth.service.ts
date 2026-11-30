import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { computed, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { IAuthUser, ILoginRequest, ILoginResponse, IRegisterRequest } from '../../models/auth.interface';
import { environment } from '../../../../environments/environment';
import { Router } from '@angular/router';


const TOKEN_KEY = 'freshcart_token';
const USER_KEY = 'freshcart_user';

/**
 * Auth state (signals) + sign in / sign out.
 * "Keep me signed in" -> localStorage (survives closing the browser),
 * otherwise sessionStorage (cleared when the tab is closed).
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
private readonly router = inject(Router);

  private readonly _token = signal<string | null>(this.read(TOKEN_KEY));
  private readonly _user = signal<IAuthUser | null>(this.readUser());

  readonly token = this._token.asReadonly();
  readonly user = this._user.asReadonly();
  readonly isLoggedIn = computed(() => !!this._token());

    /** The signed-in user's id, read from the token payload. */
  readonly userId = computed(() => {
    const token = this._token();
    if (!token) return '';
    try {
      const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      return (JSON.parse(atob(payload)).id as string) ?? '';
    } catch {
      return '';
    }
  });

  login(credentials: ILoginRequest, remember = false): Observable<ILoginResponse> {
    return this.http
      .post<ILoginResponse>(`${environment.baseUrl}/api/v1/auth/signin`, credentials)
      .pipe(tap((res) => this.save(res, remember)));
  }

  /** Creates the account. The visitor is NOT signed in: they are sent to the login page instead. */
  register(data: IRegisterRequest): Observable<ILoginResponse> {
    return this.http.post<ILoginResponse>(`${environment.baseUrl}/api/v1/auth/signup`, data);
  }

  /**
   * Hands the new account's credentials from the sign up page to the login page.
   * Kept in memory only (not in the URL, history or storage) and cleared as soon as it is read.
   */
  private prefill: ILoginRequest | null = null;

  setPrefill(credentials: ILoginRequest) {
    this.prefill = credentials;
  }

  takePrefill(): ILoginRequest | null {
    const credentials = this.prefill;
    this.prefill = null;
    return credentials;
  }

  logout() {
    this._token.set(null);
    this._user.set(null);
    if (this.isBrowser) {
      for (const storage of [localStorage, sessionStorage]) {
        storage.removeItem(TOKEN_KEY);
        storage.removeItem(USER_KEY);
      }
    }
    // replaceUrl: the Back button won't return to the page they were signed in on
    this.router.navigate(['/login'], { replaceUrl: true });
  }

  private save(res: ILoginResponse, remember: boolean) {
    this._token.set(res.token);
    this._user.set(res.user);
    if (!this.isBrowser) return;
    const storage = remember ? localStorage : sessionStorage;
    storage.setItem(TOKEN_KEY, res.token);
    storage.setItem(USER_KEY, JSON.stringify(res.user));
  }

  private read(key: string): string | null {
    if (!this.isBrowser) return null;
    return localStorage.getItem(key) ?? sessionStorage.getItem(key);
  }

  private readUser(): IAuthUser | null {
    try {
      const raw = this.read(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
    /** Merge changes (e.g. after editing the profile) into the signed-in user and persist them. */
  updateUser(changes: Partial<IAuthUser>) {
    const current = this._user();
    if (!current) return;
    const next = { ...current, ...changes };
    this._user.set(next);
    this.persist(USER_KEY, JSON.stringify(next));
  }

  /** Replace the token (the API issues a new one after a password change). */
  updateToken(token: string) {
    this._token.set(token);
    this.persist(TOKEN_KEY, token);
  }

  /** Write to whichever storage the session already uses (local = "keep me signed in"). */
  private persist(key: string, value: string) {
    if (!this.isBrowser) return;
    const storage = localStorage.getItem(TOKEN_KEY) ? localStorage : sessionStorage;
    storage.setItem(key, value);
  }
    /** Step 1: emails a 6-digit reset code. */
  forgotPassword(email: string): Observable<{ statusMsg: string; message: string }> {
    return this.http.post<{ statusMsg: string; message: string }>(
      `${environment.baseUrl}/api/v1/auth/forgotPasswords`,
      { email },
    );
  }

  /** Step 2: checks the code. */
  verifyResetCode(resetCode: string): Observable<{ status: string }> {
    return this.http.post<{ status: string }>(
      `${environment.baseUrl}/api/v1/auth/verifyResetCode`,
      { resetCode },
    );
  }

  /** Step 3: sets the new password. */
  resetPassword(email: string, newPassword: string): Observable<{ token: string }> {
    return this.http.put<{ token: string }>(
      `${environment.baseUrl}/api/v1/auth/resetPassword`,
      { email, newPassword },
    );
  }
}