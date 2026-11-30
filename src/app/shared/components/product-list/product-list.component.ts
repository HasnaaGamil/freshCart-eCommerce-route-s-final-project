import { Component, computed, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { catchError, of, switchMap, tap } from 'rxjs';
import { IProduct } from '../../../core/models/Iproduct.interface';
import { ProductsService } from '../../services/products/products.service';
import { ProductCardComponent } from '../product-card/product-card.component';
import { CartService } from '../../../core/services/cart/cart.service';
import { WishlistService } from '../../../core/services/wishlist/wishlist.service';

/**
 * Loads products (optionally filtered) and shows them as a grid of cards,
 * with loading / error / empty states. Used on Home and Shop.
 *
 *   <app-product-list />                                  all products
 *   <app-product-list [categoryId]="id" [showCount]="true" />
 */
@Component({
  selector: 'app-product-list',
  imports: [ProductCardComponent],
  templateUrl: './product-list.component.html',
})
export class ProductListComponent {
  private readonly productsService = inject(ProductsService);
  private readonly wishlist = inject(WishlistService);
  private readonly cart = inject(CartService);

  categoryId = input<string | null>(null);
  subcategoryId = input<string | null>(null);
  brandId = input<string | null>(null);
  /** Show "Showing N products" above the grid */
  showCount = input(false);
  /** Emits every time a (filtered) list finishes loading */
  productsLoaded = output<IProduct[]>();

  products = signal<IProduct[]>([]);
  isLoading = signal(true);
  hasError = signal(false);
  wishlistIds = this.wishlist.ids;

  readonly skeletons = Array.from({ length: 10 }, (_, i) => i);

  private readonly filters = computed(() => ({
    category: this.categoryId() ?? undefined,
    subcategory: this.subcategoryId() ?? undefined,
    brand: this.brandId() ?? undefined,
  }));

  constructor() {
    // Reloads whenever a filter changes; switchMap cancels the previous request
    toObservable(this.filters)
      .pipe(
        tap(() => {
          this.isLoading.set(true);
          this.hasError.set(false);
        }),
        switchMap((filters) => this.productsService.getProducts(filters).pipe(catchError(() => of(null)))),
        takeUntilDestroyed(),
      )
      .subscribe((response) => {
        if (response) {
          this.products.set(response.data);
          this.productsLoaded.emit(response.data);
        } else {
          this.hasError.set(true);
        }
        this.isLoading.set(false);
      });
  }

  onToggleWishlist(product: IProduct) {
    this.wishlist.toggle(product);
  }

  onAddToCart(product: IProduct) {
    this.cart.add(product);
  }
}