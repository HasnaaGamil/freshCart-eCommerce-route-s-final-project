import { DecimalPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart/cart.service';  
import { AuthService } from '../../core/services/auth/auth.service';
import { OrdersService } from '../../core/services/orders/orders.service';

@Component({
  selector: 'app-cart',
  imports: [RouterLink, DecimalPipe],
  templateUrl: './cart.component.html',
})
export class CartComponent {
  private readonly orders = inject(OrdersService);

  protected readonly cart = inject(CartService);

  protected readonly auth = inject(AuthService);
  isLoggedIn = this.auth.isLoggedIn;
  ngOnInit() {
    this.orders.takePendingPayment(); // cancelled payment: forget it
  }
}