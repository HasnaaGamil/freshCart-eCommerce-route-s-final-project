import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { computed, effect, inject, Injectable, PLATFORM_ID, signal, untracked } from '@angular/core';
import { catchError, forkJoin, map, Observable, of, switchMap, throwError } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { CartItem, ICartApiResponse } from '../../models/icart.interface';
import { IProduct } from '../../models/Iproduct.interface';
import { AuthService } from '../auth/auth.service';


const STORAGE_KEY = 'freshcart_cart';

/**
 * Cart state (signals).
 *  - Signed out: kept in localStorage (guest cart).
 *  - Signed in:  saved on the account through /api/v1/cart. On sign in the guest items are
 *                merged into the account; on sign out the cart is cleared.
 */
@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly url = `${environment.baseUrl}/api/v2/cart`;

  private readonly _items = signal<CartItem[]>(this.auth.isLoggedIn() ? [] : this.readGuest());
  private wasLoggedIn = false;

  readonly items = this._items.asReadonly();
  /** Total number of units in the cart (used for the navbar badge) */
  readonly count = computed(() => this._items().reduce((sum, item) => sum + item.quantity, 0));
  readonly subtotal = computed(() => this._items().reduce((sum, item) => sum + item.price * item.quantity, 0));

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

    // Guests keep their cart in localStorage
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

  /** Price per unit that is charged for a cart line */
  unitPrice(item: CartItem): number {
    return item.price;
  }

  add(product: IProduct, quantity = 1) {
    const max = Math.max(1, product.quantity);
    const existing = this._items().find((i) => i.product._id === product._id);
    const newQuantity = Math.min((existing?.quantity ?? 0) + quantity, max);

    this._items.update((items) =>
      existing
        ? items.map((i) => (i.product._id === product._id ? { ...i, quantity: newQuantity } : i))
        : [...items, { product, quantity: newQuantity, price: product.priceAfterDiscount ?? product.price }],
    );

    if (!this.auth.isLoggedIn()) return;
    const request$ = existing
      ? this.putCount(product._id, newQuantity)
      : this.http.post(this.url, { productId: product._id }).pipe(
          switchMap(() => (newQuantity > 1 ? this.putCount(product._id, newQuantity) : of(null))),
        );
    request$.subscribe({ error: () => this.reloadFromServer() });
  }

  setQuantity(id: string, quantity: number) {
    const item = this._items().find((i) => i.product._id === id);
    if (!item) return;
    const clamped = Math.min(Math.max(1, quantity), Math.max(1, item.product.quantity));

    this._items.update((items) => items.map((i) => (i.product._id === id ? { ...i, quantity: clamped } : i)));
    if (this.auth.isLoggedIn()) {
      this.putCount(id, clamped).subscribe({ error: () => this.reloadFromServer() });
    }
  }

  remove(id: string) {
    this._items.update((items) => items.filter((i) => i.product._id !== id));
    if (this.auth.isLoggedIn()) {
      this.http.delete(`${this.url}/${id}`).subscribe({ error: () => this.reloadFromServer() });
    }
  }

  clear() {
    this._items.set([]);
    if (this.auth.isLoggedIn()) {
      this.http.delete(this.url).subscribe({ error: () => this.reloadFromServer() });
    }
  }

  // ---------- server sync ----------

  private putCount(id: string, count: number) {
    return this.http.put(`${this.url}/${id}`, { count });
  }

  /** The account's cart; a 404 just means it has no cart yet. */
  private fetchServer(): Observable<CartItem[]> {
    return this.http.get<ICartApiResponse>(this.url).pipe(
      map((res) =>
        res.data.products
          .filter((line) => typeof line.product !== 'string')
          .map((line) => ({
            product: { ...(line.product as IProduct), price: line.price },
            quantity: line.count,
            price: line.price,
          })),
      ),
      catchError((error: HttpErrorResponse) => (error.status === 404 ? of([] as CartItem[]) : throwError(() => error))),
    );
  }

  /** After a failed change, show what the server really has. */
  private reloadFromServer() {
    this.fetchServer().subscribe({ next: (items) => this._items.set(items), error: () => {} });
  }

  private pushItem(item: CartItem): Observable<unknown> {
    return this.http.post(this.url, { productId: item.product._id }).pipe(
      switchMap(() => (item.quantity > 1 ? this.putCount(item.product._id, item.quantity) : of(null))),
      catchError(() => of(null)),
    );
  }

  /** Loads the account's cart, first adding any guest items it doesn't have yet. */
  private syncWithServer() {
    const guest = this.readGuest();

    this.fetchServer()
      .pipe(
        switchMap((server) => {
          const missing = guest.filter((g) => !server.some((s) => s.product._id === g.product._id));
          if (!missing.length) return of(server);
          return forkJoin(missing.map((g) => this.pushItem(g))).pipe(switchMap(() => this.fetchServer()));
        }),
      )
      .subscribe({
        next: (items) => {
          this._items.set(items);
          this.clearGuest();
        },
        error: () => {
          // keep what is on screen; the cart will sync on the next sign in
        },
      });
  }

  // ---------- guest storage ----------

  private readGuest(): CartItem[] {
    if (!this.isBrowser) return [];
    try {
      const items: Partial<CartItem>[] = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
      // older saved carts had no `price` per line
      return items
        .filter((i): i is CartItem & { product: IProduct } => !!i.product && !!i.quantity)
        .map((i) => ({
          product: i.product,
          quantity: i.quantity,
          price: i.price ?? i.product.priceAfterDiscount ?? i.product.price,
        }));
    } catch {
      return [];
    }
  }

  private clearGuest() {
    if (this.isBrowser) localStorage.removeItem(STORAGE_KEY);
  }
    /** The account cart's id, which the orders API needs. Fetched fresh so it is never stale. */
  fetchCartId(): Observable<string> {
    return this.http.get<ICartApiResponse>(this.url).pipe(map((res) => res.cartId ));
  }

  /** Empties the on-screen cart only. Creating an order already clears the cart on the server. */
  resetLocal() {
    this._items.set([]);
  }

  /** Reloads the cart from the server (used when the user returns from Stripe). */
  refresh() {
    this.reloadFromServer();
  }
}