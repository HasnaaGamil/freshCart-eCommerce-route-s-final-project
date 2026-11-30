import { DecimalPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IProduct } from '../../core/models/Iproduct.interface';
import { CartService } from '../../core/services/cart/cart.service';
import { WishlistService } from '../../core/services/wishlist/wishlist.service';

@Component({
  selector: 'app-wishlist',
  imports: [RouterLink, DecimalPipe],
  templateUrl: './wishlist.component.html',
})
export class WishlistComponent {
  protected readonly wishlist = inject(WishlistService);
  private readonly cart = inject(CartService);

  unitPrice(product: IProduct): number {
    return product.priceAfterDiscount ?? product.price;
  }

  hasDiscount(product: IProduct): boolean {
    return !!product.priceAfterDiscount && product.priceAfterDiscount < product.price;
  }

  addToCart(product: IProduct) {
    this.cart.add(product);
  }
}