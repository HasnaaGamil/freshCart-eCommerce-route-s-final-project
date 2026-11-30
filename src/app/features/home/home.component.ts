import { Component, computed, inject, OnInit, signal, WritableSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SectionTitleComponent } from '../../shared/components/section-title/section-title.component';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';
import { ProductsService } from '../../shared/services/products/products.service';
import { IProduct } from '../../core/models/Iproduct.interface';
import { ProductListComponent } from '../../shared/components/product-list/product-list.component';
import { CategoryListComponent } from '../../shared/components/category-list/category-list.component';
import { ServiceHighlightsComponent } from './components/service-highlights/service-highlights.component';
import { PromoBannersComponent } from './components/promo-banners/promo-banners.component';
import { NewsletterAppComponent } from './components/newsletter-app/newsletter-app.component';
import { HeroSliderComponent } from './components/hero-slider/hero-slider.component';

@Component({
  imports: [SectionTitleComponent, ProductCardComponent, RouterLink, ProductListComponent, CategoryListComponent, ServiceHighlightsComponent, PromoBannersComponent, NewsletterAppComponent, HeroSliderComponent],
  selector: 'app-home',
  styleUrl: './home.component.css',
  templateUrl: './home.component.html',
})
export class HomeComponent implements OnInit {
  private readonly productsService = inject(ProductsService);

  productList: WritableSignal<IProduct[]> = signal([]);
  isLoading = signal(true);
  hasError = signal(false);
  wishlistIds = signal<Set<string>>(new Set());

  // "Featured" = the 10 best-rated products
  // featuredProducts = computed(() =>
  //   [...this.productList()].sort((a, b) => b.ratingsAverage - a.ratingsAverage).slice(0, 10),
  // );

  ngOnInit(): void {
    this.getAllProducts();
  }

  getAllProducts() {
    this.productsService.getAllProducts().subscribe({
      next: (response) => {
        this.productList.set(response.data);
        this.isLoading.set(false);
      },
      error: () => {
        this.hasError.set(true);
        this.isLoading.set(false);
      },
    });
  }

  onToggleWishlist(product: IProduct) {
    this.wishlistIds.update((ids) => {
      const next = new Set(ids);
      next.has(product._id) ? next.delete(product._id) : next.add(product._id);
      return next;
    });
  }

  onAddToCart(product: IProduct) {
    // TODO: call your cart service
  }
}