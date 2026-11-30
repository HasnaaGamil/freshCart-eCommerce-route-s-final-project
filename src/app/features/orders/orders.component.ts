import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IOrder } from '../../core/models/iorder.interface';
import { AuthService } from '../../core/services/auth/auth.service';
import { CartService } from '../../core/services/cart/cart.service';
import { OrdersService } from '../../core/services/orders/orders.service';

type PaymentNotice = 'confirming' | 'success' | 'delayed' | null;
@Component({
  selector: 'app-orders',
  imports: [RouterLink, DatePipe, DecimalPipe],
  templateUrl: './orders.component.html',
})

export class OrdersComponent implements OnInit {
  private readonly ordersService = inject(OrdersService);
  private readonly auth = inject(AuthService);
  private readonly cart = inject(CartService);

  readonly orders = signal<IOrder[]>([]);
  readonly isLoading = signal(true);
  readonly hasError = signal(false);
  readonly expandedId = signal<string | null>(null);
  private readonly destroyRef = inject(DestroyRef);

  readonly paymentNotice = signal<PaymentNotice>(null);
  private tries = 0;
  private timer?: ReturnType<typeof setTimeout>;
  constructor() {
    this.destroyRef.onDestroy(() => clearTimeout(this.timer));
  }

  ngOnInit(): void {
   this.cart.refresh();
    this.load(this.ordersService.takePendingPayment());
  }

  load(waitSince: number | null = null, silent = false) {
    const userId = this.auth.userId();
    if (!userId) {
      this.hasError.set(true);
      this.isLoading.set(false);
      return;
    }

    if (!silent) {
      this.isLoading.set(true);
      this.hasError.set(false);
    }

    this.ordersService.getUserOrders(userId).subscribe({
      next: (orders) => {
        const sorted = [...orders].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
        this.orders.set(sorted);
        this.isLoading.set(false);

        if (waitSince === null) return;

        // allow a minute of clock difference between this device and the server
        const arrived = sorted.some((o) => +new Date(o.createdAt) >= waitSince - 60_000);
        if (arrived) {
          this.paymentNotice.set('success');
        } else if (++this.tries < 6) {
          this.paymentNotice.set('confirming');
          this.timer = setTimeout(() => this.load(waitSince, true), 2000);
        } else {
          this.paymentNotice.set('delayed');
        }
      },
      error: () => {
        if (silent) return; // keep what is on screen; the next retry may work
        this.hasError.set(true);
        this.isLoading.set(false);
      },
    });
  }

  toggle(id: string) {
    this.expandedId.update((current) => (current === id ? null : id));
  }

  /** Total units in an order ("4 items"). */
  itemCount(order: IOrder): number {
    return order.cartItems.reduce((sum, item) => sum + item.count, 0);
  }

  subtotal(order: IOrder): number {
    return order.totalOrderPrice - order.shippingPrice - order.taxPrice;
  }
}