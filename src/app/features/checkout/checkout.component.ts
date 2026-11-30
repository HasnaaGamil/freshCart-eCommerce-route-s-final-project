import { DecimalPipe, DOCUMENT } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { IAddress } from '../../core/models/address.interface';
import { AddressesService } from '../../core/services/address/address.service';
import { CartService } from '../../core/services/cart/cart.service';
import { OrdersService } from '../../core/services/orders/orders.service';

type PaymentMethod = 'cash' | 'online';

/** Value of `selectedId` when the user wants to type a new address. */
const NEW_ADDRESS = 'new';

@Component({
  selector: 'app-checkout',
  imports: [ReactiveFormsModule, RouterLink, DecimalPipe],
  templateUrl: './checkout.component.html',
})
export class CheckoutComponent implements OnInit {
  protected readonly cart = inject(CartService);
  private readonly orders = inject(OrdersService);
  private readonly addressesService = inject(AddressesService);
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);

  readonly newAddressId = NEW_ADDRESS;

  readonly paymentMethod = signal<PaymentMethod>('cash');
  readonly isPlacing = signal(false);
  readonly errorMessage = signal('');

  // ---- saved addresses ----
  readonly addresses = signal<IAddress[]>([]);
  readonly addressesLoading = signal(true);
  readonly selectedId = signal<string>(NEW_ADDRESS);
  readonly usingNew = computed(() => this.selectedId() === NEW_ADDRESS);
  readonly selectedAddress = computed(() => this.addresses().find((a) => a._id === this.selectedId()) ?? null);

  readonly form = new FormGroup({
    city: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    details: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(5)] }),
    phone: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/^01[0125][0-9]{8}$/)],
    }),
  });

  ngOnInit(): void {
    this.addressesService.getAll().subscribe({
      next: (res) => {
        this.addresses.set(res.data);
        // pre-select the first saved address, otherwise fall back to the manual form
        this.selectedId.set(res.data.length ? res.data[0]._id : NEW_ADDRESS);
        this.addressesLoading.set(false);
      },
      error: () => {
        // couldn't load saved addresses: the manual form still works
        this.addressesLoading.set(false);
      },
    });
  }

  invalid(name: 'city' | 'details' | 'phone'): boolean {
    const c = this.form.controls[name];
    return c.invalid && c.touched;
  }

  placeOrder() {
    if (this.isPlacing()) return;

    const saved = this.selectedAddress();

    // only the manual form needs validating; a saved address is already valid
    if (!saved && this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isPlacing.set(true);
    this.errorMessage.set('');

    const shippingAddress = saved
      ? { city: saved.city, details: saved.details, phone: saved.phone }
      : this.form.getRawValue();
    const cartId$ = this.cart.fetchCartId();

    if (this.paymentMethod() === 'online') {
      cartId$
        .pipe(
          switchMap((cartId) =>
            this.orders.createCheckoutSession(cartId, shippingAddress, this.document.location.origin),
          ),
        )
        .subscribe({
          next: (res) => {
            this.orders.markPendingPayment();
            this.document.location.href = res.session.url; // leaves the app, so the button stays locked
          },
          error: (err: HttpErrorResponse) => this.fail(err),
        });
      return;
    }

    cartId$.pipe(switchMap((cartId) => this.orders.createCashOrder(cartId, shippingAddress))).subscribe({
      next: () => {
        this.cart.resetLocal();
        this.router.navigate(['/allorders'], { replaceUrl: true });
      },
      error: (err: HttpErrorResponse) => this.fail(err),
    });
  }

  private fail(err: HttpErrorResponse) {
    this.isPlacing.set(false);
    this.errorMessage.set(err.error?.message ?? 'Something went wrong while placing your order. Please try again.');
  }
}