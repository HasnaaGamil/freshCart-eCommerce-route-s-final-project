import { Component, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { catchError, map, of, switchMap } from 'rxjs';
import { IProduct } from '../../../../core/models/Iproduct.interface';
import { ProductCardComponent } from '../../../../shared/components/product-card/product-card.component';
import { SectionTitleComponent } from '../../../../shared/components/section-title/section-title.component';
import { ProductsService } from '../../../../shared/services/products/products.service';
import { CartService } from '../../../../core/services/cart/cart.service';
import { WishlistService } from '../../../../core/services/wishlist/wishlist.service';

/** "You May Also Like": other products from the same category in a scrollable row. */
@Component({
  selector: 'app-related-products',
  imports: [SectionTitleComponent, ProductCardComponent],
  template: `
    @if (related().length) {
      <section class="py-10">
        <app-section-title title="You May Also" highlight="Like">
          <div class="flex gap-3">
            <button
              type="button"
              class="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-700 transition hover:bg-green-600 hover:text-white"
              aria-label="Previous products"
              (click)="scroll(-1)"
            >
              <i class="fa-solid fa-chevron-left"></i>
            </button>
            <button
              type="button"
              class="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-700 transition hover:bg-green-600 hover:text-white"
              aria-label="Next products"
              (click)="scroll(1)"
            >
              <i class="fa-solid fa-chevron-right"></i>
            </button>
          </div>
        </app-section-title>

        <div
          #track
          class="mx-6 flex snap-x gap-5 overflow-x-auto scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          @for (item of related(); track item._id) {
            <div class="w-72 shrink-0 snap-start">
              <app-product-card
                [product]="item"
                [wishlisted]="wishlistIds().has(item._id)"
                (toggleWishlist)="onToggleWishlist($event)"
                (addToCart)="onAddToCart($event)"
              />
            </div>
          }
        </div>
      </section>
    }
  `,
})
export class RelatedProductsComponent {
  private readonly productsService = inject(ProductsService);
  private readonly wishlist = inject(WishlistService);
  private readonly cart = inject(CartService);

  /** The product currently shown; related ones share its category */
  product = input.required<IProduct>();

  related = signal<IProduct[]>([]);
  wishlistIds = this.wishlist.ids;
  private track = viewChild<ElementRef<HTMLElement>>('track');

  constructor() {
    toObservable(this.product)
      .pipe(
        switchMap((current) =>
          this.productsService.getProducts({ category: current.category._id }).pipe(
            map((res) => res.data.filter((p) => p._id !== current._id).slice(0, 12)),
            catchError(() => of([] as IProduct[])),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((list) => this.related.set(list));
  }

  scroll(direction: 1 | -1) {
    const el = this.track()?.nativeElement;
    el?.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: 'smooth' });
  }

  onToggleWishlist(product: IProduct) {
    this.wishlist.toggle(product);
  }

  onAddToCart(product: IProduct) {
    this.cart.add(product);
  }
}