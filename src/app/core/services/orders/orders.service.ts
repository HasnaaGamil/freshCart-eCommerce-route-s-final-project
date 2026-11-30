import { HttpClient } from '@angular/common/http';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { IOrder } from '../../models/iorder.interface';
import { isPlatformBrowser } from '@angular/common';

export interface IShippingAddress {
  details: string;
  phone: string;
  city: string;
  postalCode?: string;
}

const PENDING_KEY = 'freshcart_pending_payment';
const PENDING_MAX_AGE = 30 * 60 * 1000; // ignore a flag older than 30 minutes
@Injectable({ providedIn: 'root' })
export class OrdersService {
  private readonly http = inject(HttpClient);
private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));


  /** Cash on delivery. */
  createCashOrder(cartId: string, shippingAddress: IShippingAddress): Observable<{ status: string; data: { _id: string } }> {
    return this.http.post<{ status: string; data: { _id: string } }>(
      `${environment.baseUrl}/api/v2/orders/${cartId}`,
      { shippingAddress },
    );
  }

  /** Online payment: returns a Stripe Checkout URL to send the user to. */
  createCheckoutSession(
    cartId: string,
    shippingAddress: IShippingAddress,
    returnUrl: string,
  ): Observable<{ status: string; session: { url: string } }> {
    return this.http.post<{ status: string; session: { url: string } }>(
      `${environment.baseUrl}/api/v1/orders/checkout-session/${cartId}`,
      { shippingAddress },
      { params: { url: returnUrl } },
    );
  }
  /** All orders of a user (the API returns a plain array). */
  getUserOrders(userId: string): Observable<IOrder[]> {
    return this.http.get<IOrder[]>(`${environment.baseUrl}/api/v1/orders/user/${userId}`);
  }
  markPendingPayment() {
    if (!this.isBrowser) return;
    try {
      sessionStorage.setItem(PENDING_KEY, String(Date.now()));
    } catch {
      // storage blocked: the page still works, just without the confirmation banner
    }
  }

  /** Returns when the payment started if the user is coming back from Stripe, and clears the flag. */
  takePendingPayment(): number | null {
    if (!this.isBrowser) return null;
    try {
      const raw = sessionStorage.getItem(PENDING_KEY);
      sessionStorage.removeItem(PENDING_KEY);
      const startedAt = Number(raw);
      return raw && Number.isFinite(startedAt) && Date.now() - startedAt < PENDING_MAX_AGE ? startedAt : null;
    } catch {
      return null;
    }
  }
}