import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, finalize, map, of, switchMap, tap } from 'rxjs';
import { IProduct } from '../../core/models/Iproduct.interface';
import { CartService } from '../../core/services/cart/cart.service';
import { ReviewsService } from '../../core/services/reviews/reviews.service';
import { WishlistService } from '../../core/services/wishlist/wishlist.service';
import { ProductsService } from '../../shared/services/products/products.service';
import { ProductGalleryComponent } from '../shop/components/product-gallery/product-gallery.component';
import { RelatedProductsComponent } from '../shop/components/related-products/related-products.component';
import { IReview } from '../../core/models/ireview.interface';

type Tab = 'details' | 'reviews' | 'shipping';

@Component({
  selector: 'app-product-details',
  imports: [RouterLink, DecimalPipe, DatePipe, ProductGalleryComponent, RelatedProductsComponent],
  templateUrl: './product-details.component.html',
})
export class ProductDetailsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly productsService = inject(ProductsService);
  private readonly reviewsService = inject(ReviewsService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly wishlist = inject(WishlistService);
  private readonly cart = inject(CartService);
  private readonly router = inject(Router);

  product = signal<IProduct | null>(null);
  isLoading = signal(true);
  hasError = signal(false);

  quantity = signal(1);
  wishlisted = computed(() => {
    const p = this.product();
    return !!p && this.wishlist.has(p._id);
  });
  linkCopied = signal(false);
  activeTab = signal<Tab>('details');

  // ---- reviews state ----
  reviews = signal<IReview[]>([]);
  reviewsLoading = signal(false);
  reviewsError = signal(false);

  newRating = signal(0);
  hoverRating = signal(0);
  reviewText = signal('');
  submitting = signal(false);
  submitError = signal<string | null>(null);
  submitSuccess = signal(false);
  editingId = signal<string | null>(null);
  deletingId = signal<string | null>(null);
  currentUserId = signal<string | null>(this.readUserId());

  readonly starRange = [1, 2, 3, 4, 5];

  readonly tabs: { id: Tab; label: string; icon: string }[] = [
    { id: 'details', label: 'Product Details', icon: 'fa-box' },
    { id: 'reviews', label: 'Reviews', icon: 'fa-star' },
    { id: 'shipping', label: 'Shipping & Returns', icon: 'fa-truck' },
  ];

  readonly keyFeatures = [
    'Premium Quality Product',
    '100% Authentic Guarantee',
    'Fast & Secure Packaging',
    'Quality Tested',
  ];

  readonly shippingInfo = [
    'Free shipping on orders over 500 EGP',
    'Standard delivery: 3-5 business days',
    'Express delivery available (1-2 business days)',
    'Track your order in real-time',
  ];

  readonly returnsInfo = [
    '30-day hassle-free returns',
    'Full refund or exchange available',
    'Free return shipping on defective items',
    'Easy online return process',
  ];

  // ---- derived values ----
  galleryImages = computed(() => {
    const p = this.product();
    if (!p) return [];
    return [p.imageCover, ...p.images.filter((img) => img !== p.imageCover)];
  });

  subcategory = computed(() => this.product()?.subcategory?.[0] ?? null);
  unitPrice = computed(() => {
    const p = this.product();
    return p ? (p.priceAfterDiscount ?? p.price) : 0;
  });
  discountPercent = computed(() => {
    const p = this.product();
    return p?.priceAfterDiscount && p.priceAfterDiscount < p.price
      ? Math.round((1 - p.priceAfterDiscount / p.price) * 100)
      : 0;
  });
  // Rating distribution (5 → 1 stars) calculated from the loaded reviews
  ratingBreakdown = computed(() => {
    const list = this.reviews();
    const total = list.length;
    return [5, 4, 3, 2, 1].map((star) => {
      const count = list.filter((r) => Math.round(r.rating) === star).length;
      return { star, count, percent: total ? Math.round((count / total) * 100) : 0 };
    });
  });
  // The logged-in user's review for this product (if any)
  myReview = computed(() => {
    const uid = this.currentUserId();
    return uid ? (this.reviews().find((r) => this.reviewerId(r) === uid) ?? null) : null;
  });
  totalPrice = computed(() => this.unitPrice() * this.quantity());
  inStock = computed(() => (this.product()?.quantity ?? 0) > 0);
  stars = computed(() => Array.from({ length: 5 }, (_, i) => i < Math.floor(this.product()?.ratingsAverage ?? 0)));

  ngOnInit(): void {
    // Re-runs if the :id param changes (e.g. clicking a related product)
    this.route.paramMap
      .pipe(
        map((params) => params.get('id') ?? ''),
        tap(() => {
          this.isLoading.set(true);
          this.hasError.set(false);
          this.quantity.set(1);
          this.activeTab.set('details');
          this.resetReviewForm();
          this.reviews.set([]);
        }),
        switchMap((id) =>
          this.productsService.getSpecificProduct(id).pipe(
            map((res) => res.data),
            catchError(() => of(null)),
          ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((product) => {
        if (product) {
          this.product.set(product);
          this.loadReviews(product._id);
        } else {
          this.product.set(null);
          this.hasError.set(true);
        }
        this.isLoading.set(false);
      });
  }

  // ---- reviews ----
  loadReviews(productId: string) {
    this.currentUserId.update((cur) => this.readUserId() ?? cur);
    this.reviewsLoading.set(true);
    this.reviewsError.set(false);
    this.reviewsService
      .getProductReviews(productId)
      .pipe(
        finalize(() => this.reviewsLoading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (res) => {
          // ignore late responses if the user already navigated to another product
          if (this.product()?._id === productId) this.reviews.set(res.data ?? []);
        },
        error: () => this.reviewsError.set(true),
      });
  }

  reviewerName(r: IReview): string {
    return typeof r.user === 'object' && r.user?.name ? r.user.name : 'Customer';
  }

  reviewerInitial(r: IReview): string {
    return this.reviewerName(r).charAt(0).toUpperCase();
  }

  onReviewInput(event: Event) {
    this.reviewText.set((event.target as HTMLTextAreaElement).value);
  }

  submitReview() {
    const product = this.product();
    if (!product || this.submitting()) return;

    const review = this.reviewText().trim();
    const rating = this.newRating();

    if (!rating) {
      this.submitError.set('Please select a rating.');
      return;
    }
    if (review.length < 3) {
      this.submitError.set('Please write a short review.');
      return;
    }

    this.submitting.set(true);
    this.submitError.set(null);
    this.submitSuccess.set(false);

    const editingId = this.editingId();
    const request$ = editingId
      ? this.reviewsService.updateReview(editingId, { review, rating })
      : this.reviewsService.addReview(product._id, { review, rating });

    request$
      .pipe(
        finalize(() => this.submitting.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (res) => {
          const u = res?.data?.user;
          if (u) this.currentUserId.set(typeof u === 'object' ? u._id : u);
          this.resetReviewForm();
          this.submitSuccess.set(true);
          this.loadReviews(product._id);
          setTimeout(() => this.submitSuccess.set(false), 3000);
        },
        error: (err) => {
          this.submitError.set(
            err?.status === 401
              ? 'Please log in to write a review.'
              : (err?.error?.message ?? 'Could not submit your review. Please try again.'),
          );
        },
      });
  }

  startEdit(r: IReview) {
    this.editingId.set(r._id);
    this.newRating.set(r.rating);
    this.reviewText.set(r.review);
    this.submitError.set(null);
    this.submitSuccess.set(false);
  }

  cancelEdit() {
    this.resetReviewForm();
  }

  deleteReview(r: IReview) {
    const product = this.product();
    if (!product || this.deletingId()) return;
    if (!confirm('Delete your review? This cannot be undone.')) return;

    this.deletingId.set(r._id);
    this.reviewsService
      .deleteReview(r._id)
      .pipe(
        finalize(() => this.deletingId.set(null)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: () => {
          this.resetReviewForm();
          this.loadReviews(product._id);
        },
        error: (err) => this.submitError.set(err?.error?.message ?? 'Could not delete your review.'),
      });
  }

  isMine(r: IReview): boolean {
    const uid = this.currentUserId();
    return !!uid && this.reviewerId(r) === uid;
  }

  private reviewerId(r: IReview): string {
    return typeof r.user === 'object' ? r.user?._id : r.user;
  }

  // Finds the logged-in user's id by looking for a JWT in local/session storage
  // (works whatever key your login flow uses). Swap for your AuthService if you have one.
  private readUserId(): string | null {
    try {
      for (const store of [localStorage, sessionStorage]) {
        for (let i = 0; i < store.length; i++) {
          const key = store.key(i);
          const id = key ? this.idFromJwt(store.getItem(key)) : null;
          if (id) return id;
        }
      }
    } catch {
      // storage unavailable (SSR / privacy mode)
    }
    return null;
  }

  private idFromJwt(value: string | null): string | null {
    if (!value) return null;
    const token = value.replace(/^"|"$/g, '').replace(/^Bearer\s+/i, '');
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    try {
      const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
      return payload.id ?? payload._id ?? payload.userId ?? payload.user?._id ?? payload.user?.id ?? null;
    } catch {
      return null;
    }
  }

  private resetReviewForm() {
    this.editingId.set(null);
    this.newRating.set(0);
    this.hoverRating.set(0);
    this.reviewText.set('');
    this.submitError.set(null);
  }

  // ---- cart / wishlist / share ----
  increase() {
    const max = this.product()?.quantity ?? 1;
    this.quantity.update((q) => Math.min(q + 1, max));
  }

  decrease() {
    this.quantity.update((q) => Math.max(q - 1, 1));
  }

  toggleWishlist() {
    const product = this.product();
    if (product) this.wishlist.toggle(product);
  }

  addToCart() {
    const product = this.product();
    if (product) this.cart.add(product, this.quantity());
  }

  buyNow() {
    this.addToCart();
    this.router.navigate(['/cart']); // TODO: go straight to checkout once it exists
  }

  async share() {
    const product = this.product();
    if (!product) return;
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: product.title, url });
      } else {
        await navigator.clipboard.writeText(url);
        this.linkCopied.set(true);
        setTimeout(() => this.linkCopied.set(false), 2000);
      }
    } catch {
      // user cancelled sharing: nothing to do
    }
  }
}