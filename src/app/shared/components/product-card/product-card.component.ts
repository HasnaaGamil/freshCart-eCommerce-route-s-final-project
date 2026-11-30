import { DecimalPipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IProduct } from '../../../core/models/Iproduct.interface';

@Component({
  selector: 'app-product-card',
  imports: [RouterLink, DecimalPipe],
  templateUrl: './product-card.component.html',
})
export class ProductCardComponent {
  product = input.required<IProduct>();
  wishlisted = input(false);

  addToCart = output<IProduct>();
  toggleWishlist = output<IProduct>();
  compare = output<IProduct>();
  quickView = output<IProduct>();

  /** Price the customer actually pays */
  finalPrice = computed(() => this.product().priceAfterDiscount ?? this.product().price);

  /** 0 when there is no discount */
  discountPercent = computed(() => {
    const { price, priceAfterDiscount } = this.product();
    return priceAfterDiscount && priceAfterDiscount < price
      ? Math.round((1 - priceAfterDiscount / price) * 100)
      : 0;
  });

  /** 5 booleans: true = filled star (rating is floored, like the design: 4.7 -> 4 stars) */
  stars = computed(() => Array.from({ length: 5 }, (_, i) => i < Math.floor(this.product().ratingsAverage)));
}