import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { computed, effect, inject, Injectable, PLATFORM_ID, signal, untracked } from '@angular/core';
import { catchError, forkJoin, map, Observable, of, switchMap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { IWishlistApiResponse } from '../../models/icart.interface';
import { IProduct } from '../../models/Iproduct.interface';
import { AuthService } from '../auth/auth.service';


const STORAGE_KEY = 'freshcart_wishlist';

/**
 * Wishlist state (signals).
 *  - Signed out: kept in localStorage (guest wishlist).
 *  - Signed in:  saved on the account through /api/v1/wishlist. On sign in the guest items are
 *                merged into the account; on sign out the list is cleared.
 */
@Injectable({ providedIn: 'root' })
export class WishlistService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly url = `${environment.baseUrl}/api/v1/wishlist`;

  private readonly _items = signal<IProduct[]>(this.auth.isLoggedIn() ? [] : this.readGuest());
  private wasLoggedIn = false;

  readonly items = this._items.asReadonly();
  readonly count = computed(() => this._items().length);
  readonly ids = computed(() => new Set(this._items().map((p) => p._id)));

  constructor() {
    // React to signing in / out
    effect(() => {
      const loggedIn = this.auth.isLoggedIn();
      untracked(() => {
        if (loggedIn) this.syncWithServer();
        else if (this.wasLoggedIn) this._items.set([]);
        this.wasLoggedIn = loggedIn;
      });
    });

    // Guests keep their list in localStorage
    effect(() => {
      const items = this._items();
      if (!this.isBrowser || this.auth.isLoggedIn()) return;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      } catch {
        // storage full / blocked: keep working in memory
      }
    });
  }

  has(id: string): boolean {
    return this.ids().has(id);
  }

  toggle(product: IProduct) {
    if (this.has(product._id)) {
      this.remove(product._id);
    } else {
      this.add(product);
    }
  }

  add(product: IProduct) {
    this._items.update((items) => [...items, product]);
    if (!this.auth.isLoggedIn()) return;

    this.http.post(this.url, { productId: product._id }).subscribe({
      error: () => this._items.update((items) => items.filter((p) => p._id !== product._id)), // undo
    });
  }

  remove(id: string) {
    const removed = this._items().find((p) => p._id === id);
    this._items.update((items) => items.filter((p) => p._id !== id));
    if (!this.auth.isLoggedIn() || !removed) return;

    this.http.delete(`${this.url}/${id}`).subscribe({
      error: () => this._items.update((items) => [...items, removed]), // undo
    });
  }

  // ---------- server sync ----------

  private fetchServer(): Observable<IProduct[]> {
    return this.http.get<IWishlistApiResponse>(this.url).pipe(map((res) => res.data));
  }

  /** Loads the account's wishlist, first adding any guest items it doesn't have yet. */
  private syncWithServer() {
    const guest = this.readGuest();

    this.fetchServer()
      .pipe(
        switchMap((server) => {
          const missing = guest.filter((g) => !server.some((s) => s._id === g._id));
          if (!missing.length) return of(server);
          return forkJoin(
            missing.map((g) => this.http.post(this.url, { productId: g._id }).pipe(catchError(() => of(null)))),
          ).pipe(switchMap(() => this.fetchServer()));
        }),
      )
      .subscribe({
        next: (items) => {
          this._items.set(items);
          this.clearGuest();
        },
        error: () => {
          // keep what is on screen; the list will sync on the next sign in
        },
      });
  }

  // ---------- guest storage ----------

  private readGuest(): IProduct[] {
    if (!this.isBrowser) return [];
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    } catch {
      return [];
    }
  }

  private clearGuest() {
    if (this.isBrowser) localStorage.removeItem(STORAGE_KEY);
  }
}