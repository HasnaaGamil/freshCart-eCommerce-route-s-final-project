import { Component, computed, inject, Signal, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, map, Observable, of, switchMap } from 'rxjs';
import { IProduct } from '../../core/models/Iproduct.interface';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { ProductListComponent } from '../../shared/components/product-list/product-list.component';
import { BrandsService } from '../../shared/services/brands/brands.service';
import { CategoriesService } from '../../shared/services/categories/categories.service';

/** Minimal shape needed by the header and the filter chips */
interface Named {
  _id: string;
  name: string;
  image?: string;
}

/**
 * /shop                                       -> all products
 * /shop?category=ID                           -> filtered by category
 * /shop?category=ID&subcategory=ID            -> category + subcategory
 * /shop?brand=ID                              -> filtered by brand
 * (filters can be combined)
 */
@Component({
  selector: 'app-shop',
  imports: [PageHeaderComponent, ProductListComponent, RouterLink],
  templateUrl: './shop.component.html',
})
export class ShopComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly categoriesService = inject(CategoriesService);
  private readonly brandsService = inject(BrandsService);

  private readonly queryParams = toSignal(this.route.queryParamMap, { requireSync: true });
  categoryId = computed(() => this.queryParams().get('category'));
  subcategoryId = computed(() => this.queryParams().get('subcategory'));
  brandId = computed(() => this.queryParams().get('brand'));

  // Names loaded from the API by id
  private readonly fetchedCategory = signal<Named | null>(null);
  private readonly fetchedSubcategory = signal<Named | null>(null);
  private readonly fetchedBrand = signal<Named | null>(null);

  // Products of the current list: every product carries its own category / subcategory / brand,
  // so they serve as a fallback if the lookup by id fails or is slow.
  private readonly loadedProducts = signal<IProduct[]>([]);

  category = computed(() => this.fetchedCategory() ?? this.fromProducts(this.categoryId(), (p) => [p.category]));
  subcategory = computed(
    () => this.fetchedSubcategory() ?? this.fromProducts(this.subcategoryId(), (p) => p.subcategory ?? []),
  );
  brand = computed(() => this.fetchedBrand() ?? this.fromProducts(this.brandId(), (p) => [p.brand]));

  constructor() {
    this.bindName(this.categoryId, (id) => this.categoriesService.getSpecificCategory(id), this.fetchedCategory);
    this.bindName(
      this.subcategoryId,
      (id) => this.categoriesService.getSpecificSubcategory(id),
      this.fetchedSubcategory,
    );
    this.bindName(this.brandId, (id) => this.brandsService.getSpecificBrand(id), this.fetchedBrand);
  }

  onProductsLoaded(products: IProduct[]) {
    this.loadedProducts.set(products);
  }

  private fromProducts(id: string | null, pick: (product: IProduct) => Named[]): Named | null {
    if (!id) return null;
    for (const product of this.loadedProducts()) {
      const match = pick(product).find((item) => item._id === id);
      if (match) return match;
    }
    return null;
  }

  /** Loads the entity for an id param (or null when the param is absent / the request fails). */
  private bindName(
    id: Signal<string | null>,
    load: (id: string) => Observable<{ data: Named }>,
    target: { set: (value: Named | null) => void },
  ) {
    toObservable(id)
      .pipe(
        switchMap((value) =>
          value
            ? load(value).pipe(
                map((res) => res.data),
                catchError(() => of(null)),
              )
            : of(null),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((entity) => target.set(entity));
  }
}